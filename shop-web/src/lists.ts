// راهنمای فایل: علاقه‌مندی‌ها و مقایسه — آینهٔ Data/ListStores.cs در .NET.
// کلیدها و شکل JSON عیناً یکی هستند، پس محتوا بین دو نسخه جابه‌جا می‌شود:
//   bazargah.wish.v1    → ["P-1001","P-1007"]
//   bazargah.compare.v1 → ["P-1001","P-1007"]   (حداکثر ۴)

import { useSyncExternalStore } from "react";
import type { ShopProduct } from "./data";

export const WISH_KEY = "bazargah.wish.v1";
export const COMPARE_KEY = "bazargah.compare.v1";
export const COMPARE_LIMIT = 4;

class StoredList {
  private ids: string[] = [];
  private listeners = new Set<() => void>();

  constructor(private readonly key: string, private readonly limit = 0) {
    this.ids = this.read();
    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === this.key) { this.ids = this.read(); this.emit(false); }
      });
    }
  }

  private read(): string[] {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  }

  private emit(write = true) {
    if (write) {
      try { localStorage.setItem(this.key, JSON.stringify(this.ids)); } catch { /* private mode */ }
    }
    this.ids = this.ids.slice();
    this.listeners.forEach((l) => l());
  }

  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => { this.listeners.delete(l); };
  };

  getSnapshot = () => this.ids;

  /** true = حالا عضو است. با رسیدن به سقف، قدیمی‌ترین بیرون می‌رود. */
  toggle(id: string): boolean {
    if (this.ids.includes(id)) {
      this.ids = this.ids.filter((x) => x !== id);
      this.emit();
      return false;
    }
    this.ids = [...this.ids, id];
    if (this.limit > 0 && this.ids.length > this.limit) {
      this.ids = this.ids.slice(this.ids.length - this.limit);
    }
    this.emit();
    return true;
  }

  has(id: string) { return this.ids.includes(id); }
  list() { return this.ids; }
  count() { return this.ids.length; }

  remove(id: string) {
    if (!this.has(id)) return;
    this.ids = this.ids.filter((x) => x !== id);
    this.emit();
  }

  clear() {
    if (this.ids.length === 0) return;
    this.ids = [];
    this.emit();
  }

  /** محصولات واقعی، به ترتیب کاتالوگ (نه ترتیب افزودن). */
  products(all: ShopProduct[]): ShopProduct[] {
    return all.filter((p) => this.ids.includes(p.id));
  }
}

export const wishlist = new StoredList(WISH_KEY);
export const compareList = new StoredList(COMPARE_KEY, COMPARE_LIMIT);

/** قلاب اشتراک — با هر تغییر دوباره رندر می‌کند. */
export function useList(list: StoredList): string[] {
  return useSyncExternalStore(list.subscribe, list.getSnapshot, list.getSnapshot);
}
