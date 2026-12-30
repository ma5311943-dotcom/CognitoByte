export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export interface ApiFetchOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
}

function mergeSignals(signalA?: AbortSignal | null, signalB?: AbortSignal): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();

  const onAbortA = () => controller.abort(signalA?.reason);
  const onAbortB = () => controller.abort(signalB?.reason);

  if (signalA) {
    if (signalA.aborted) controller.abort(signalA.reason);
    else signalA.addEventListener("abort", onAbortA, { once: true });
  }
  if (signalB) {
    if (signalB.aborted) controller.abort(signalB.reason);
    else signalB.addEventListener("abort", onAbortB, { once: true });
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      signalA?.removeEventListener("abort", onAbortA);
      signalB?.removeEventListener("abort", onAbortB);
    },
  };
}

async function parseResponseBody(res: Response): Promise<unknown> {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }
  try {
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  } catch {
    return null;
  }
}

function extractErrorMessage(data: unknown, status: number): string {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (typeof record.error === "string" && record.error.trim()) return record.error;
    if (typeof record.message === "string" && record.message.trim()) return record.message;
  }
  if (status >= 500) return "Server error. Please try again in a moment.";
  if (status === 404) return "Requested resource was not found.";
  if (status === 401) return "Please sign in to continue.";
  if (status === 403) return "You do not have permission to perform this action.";
  return `Request failed (${status})`;
}

export async function apiFetch<T = unknown>(url: string, options: ApiFetchOptions = {}): Promise<T> {
  const { timeoutMs = 15000, retries, signal: externalSignal, headers, body, method = "GET", ...rest } = options;

  const isIdempotent = method.toUpperCase() === "GET" || method.toUpperCase() === "HEAD";
  const maxAttempts = 1 + (retries ?? (isIdempotent ? 1 : 0));

  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const timeoutController = new AbortController();
    const timer = setTimeout(() => timeoutController.abort(new Error("Request timed out")), timeoutMs);
    const { signal, cleanup } = mergeSignals(externalSignal, timeoutController.signal);

    try {
      const mergedHeaders = new Headers(headers);
      if (body && !(body instanceof FormData) && !mergedHeaders.has("Content-Type")) {
        mergedHeaders.set("Content-Type", "application/json");
      }

      const res = await fetch(url, {
        method,
        body,
        headers: mergedHeaders,
        signal,
        ...rest,
      });

      const data = await parseResponseBody(res);

      if (!res.ok) {
        const err = new ApiError(extractErrorMessage(data, res.status), res.status, data);
        if (isIdempotent && res.status >= 500 && attempt + 1 < maxAttempts) {
          lastError = err;
          await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
          continue;
        }
        throw err;
      }

      return data as T;
    } catch (error) {
      if (externalSignal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      if (timeoutController.signal.aborted) {
        const timeoutErr = new ApiError("Request timed out. Please check your connection and try again.", 408);
        if (isIdempotent && attempt + 1 < maxAttempts) {
          lastError = timeoutErr;
          continue;
        }
        throw timeoutErr;
      }
      if (error instanceof ApiError) {
        throw error;
      }
      lastError = error;
      if (isIdempotent && attempt + 1 < maxAttempts) {
        await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
        continue;
      }
      throw new ApiError("Network error. Please check your internet connection.", 0);
    } finally {
      clearTimeout(timer);
      cleanup();
    }
  }

  throw lastError instanceof Error ? lastError : new ApiError("Request failed.", 0);
}
