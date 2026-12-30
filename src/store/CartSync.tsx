"use client";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { setItems } from "@/store/cartSlice";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiFetch, isAbortError } from "@/lib/api-client";

export function CartSync() {
  const { user, loading } = useAuth();
  const dispatch = useDispatch();
  const items = useSelector((s: RootState) => s.cart.items);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const hydrated = useRef(false);

  // Load the user's cart from the server when they log in.
  useEffect(() => {
    if (loading) return;
    if (!user) {
      hydrated.current = false;
      return;
    }

    const controller = new AbortController();
    hydrated.current = false;

    apiFetch<{ items?: typeof items }>("/api/cart", { signal: controller.signal, retries: 1 })
      .then((data) => {
        if (controller.signal.aborted) return;
        const serverItems = Array.isArray(data?.items) ? data.items : [];
        const localItems = itemsRef.current;
        const merged = serverItems.length > 0 ? serverItems : localItems;
        dispatch(setItems(merged));
        hydrated.current = true;
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        hydrated.current = true;
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, loading]);

  // Save the cart to the server whenever it changes (debounced, after hydration).
  useEffect(() => {
    if (loading || !user || !hydrated.current) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      apiFetch("/api/cart", {
        method: "PUT",
        body: JSON.stringify({ items }),
        signal: controller.signal,
      }).catch((err) => {
        if (!isAbortError(err)) {
          // Non-fatal sync error; local storage still keeps items
        }
      });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [items, loading, user]);

  return null;
}
