// راهنمای فایل: سبد خرید — آینهٔ Data/CartStore.cs در نسخهٔ Blazor.
// کلید و شکل ذخیره‌سازی عیناً یکی است، پس سبد بین دو نسخه جابه‌جا می‌شود:
//   key: "bazargah.cart.v1" ، value: {"P-1001":2,"P-1007":1}
// هزینهٔ ارسال و آستانهٔ رایگان هم همان اعداد .NET است.

import { useSyncExternalStore } from "react";
import type { ShopProduct } from "./data";

export const STORAGE_KEY = "bazargah.cart.v1";
const FREE_SHIPPING_AT = 500_000;
const SHIPPING_FEE = 49_000;

type QtyMap = Record<string, number>;

function read(): QtyMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as QtyMap;
    const out: QtyMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "number" && v > 0) out[k] = Math.min(99, Math.trunc(v));
    }
    return out;
  } catch {
    return {};
  }
}

let qty: QtyMap = read();
const listeners = new Set<() => void>();

function emit() {
  qty = { ...qty };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(qty));
  } catch {
    /* حالت خصوصی مرورگر — سبد در حافظه کار می‌کند */
  }
  listeners.forEach((l) => l());
}

// همگام‌سازی بین تب‌ها — رفتاری که نسخهٔ Blazor ندارد ولی ضرری هم نمی‌زند.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) { qty = read(); listeners.forEach((l) => l()); }
  });
}

export const cart = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getQty(): QtyMap {
    return qty;
  },
  count(): number {
    return Object.values(qty).reduce((a, b) => a + b, 0);
  },
  qtyOf(id: string): number {
    return qty[id] ?? 0;
  },
  add(id: string, n = 1) {
    qty[id] = Math.min(99, (qty[id] ?? 0) + n);
    if (qty[id] <= 0) delete qty[id];
    emit();
  },
  setQty(id: string, n: number) {
    const v = Math.min(99, Math.trunc(n));
    if (v <= 0) delete qty[id]; else qty[id] = v;
    emit();
  },
  remove(id: string) {
    delete qty[id];
    emit();
  },
  clear() {
    qty = {};
    emit();
  },
};

export interface CartLine {
  productId: string;
  name: string;
  unitPrice: number;
  color: string;
  glyph: string;
  qty: number;
  total: number;
}

/** ردیف‌های سبد به ترتیب محصولات کاتالوگ — همان ترتیب CartStore.Lines در .NET. */
export function buildLines(products: ShopProduct[]): CartLine[] {
  return products
    .filter((p) => (qty[p.id] ?? 0) > 0)
    .map((p) => {
      const q = qty[p.id];
      return {
        productId: p.id,
        name: p.name,
        unitPrice: p.price,
        color: p.color,
        glyph: p.glyph,
        qty: q,
        total: p.price * q,
      };
    });
}

export function subtotal(lines: CartLine[]): number {
  return lines.reduce((a, l) => a + l.total, 0);
}

export function shippingOf(sub: number): number {
  return sub === 0 || sub >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE;
}

export const shipping = { freeAt: FREE_SHIPPING_AT, fee: SHIPPING_FEE };

/** قلاب ساده برای اشتراک در سبد. */
export function useCartVersion(): number {
  return useSyncExternalStore(
    cart.subscribe,
    () => JSON.stringify(qty),
    () => JSON.stringify(qty),
  ) as unknown as number;
}
