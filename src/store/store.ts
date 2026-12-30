import { configureStore } from "@reduxjs/toolkit";
import cartReducer, { type CartItem } from "./cartSlice";

const STORAGE_KEY = "cognitobyte-cart";

export { STORAGE_KEY };

function sanitizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      productId: typeof item.productId === "string" ? item.productId : "",
      name: typeof item.name === "string" ? item.name : "",
      price: Number(item.price) || 0,
      slug: typeof item.slug === "string" ? item.slug : "",
      imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : undefined,
      quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
    }))
    .filter((item) => item.productId.length > 0 && item.name.length > 0);
}

function loadCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeCartItems(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
  preloadedState: {
    cart: { items: loadCart(), isOpen: false },
  },
});

store.subscribe(() => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store.getState().cart.items));
  } catch {
    // ignore storage errors
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
