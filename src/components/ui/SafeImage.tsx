"use client";

import { useState, useEffect, type ReactNode } from "react";
import Image, { type ImageProps } from "next/image";

const OPTIMIZED_HOSTS = new Set(["images.unsplash.com", "res.cloudinary.com"]);

function resolveSafeSrc(raw?: string | null): { src: string; unoptimized: boolean } | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("/")) {
    return { src: trimmed, unoptimized: false };
  }

  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return { src: trimmed, unoptimized: true };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return {
      src: parsed.toString(),
      unoptimized: !OPTIMIZED_HOSTS.has(parsed.hostname),
    };
  } catch {
    return null;
  }
}

interface SafeImageProps extends Omit<ImageProps, "src"> {
  src?: string | null;
  fallback?: ReactNode;
}

/**
 * Renders Next/Image safely for both local/configured domains and arbitrary
 * external URLs without throwing Next.js SSR hostname configuration errors.
 */
export function SafeImage({ src, alt, fallback = null, unoptimized, onError, ...rest }: SafeImageProps) {
  const resolved = resolveSafeSrc(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!resolved || failed) {
    return <>{fallback}</>;
  }

  return (
    <Image
      {...rest}
      src={resolved.src}
      alt={alt || ""}
      unoptimized={unoptimized || resolved.unoptimized}
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
    />
  );
}
