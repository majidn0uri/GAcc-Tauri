// راهنمای فایل: منطق مشترک فیلتر/جست‌وجو/مرتب‌سازی — آینهٔ Data/Querying.cs در .NET.
// هر تغییر در ترتیب مرتب‌سازی یا معیار فیلتر باید در هر دو فایل انجام شود، وگرنه
// نتیجهٔ دو نسخه یکی نمی‌ماند (و e2e آن را لو می‌دهد).

import type { ShopData, ShopProduct } from "./data";
import { faNum } from "./data";

export interface ProductQuery {
  cat?: string | null;
  brand?: string | null;
  seller?: string | null;
  q?: string | null;
  min?: number | null;
  max?: number | null;
  rating?: number | null;
  inStock?: boolean;
  onSale?: boolean;
  sort?: string;
}

export function discountPct(p: ShopProduct): number {
  return p.oldPrice && p.oldPrice > p.price
    ? Math.round(((p.oldPrice - p.price) * 100) / p.oldPrice)
    : 0;
}

const eq = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const has = (hay: string, needle: string) => hay.toLowerCase().includes(needle.toLowerCase());

export function runQuery(data: ShopData, q: ProductQuery): ShopProduct[] {
  let items = data.products.slice();

  if (q.cat) items = items.filter((p) => eq(p.category, q.cat!));
  if (q.seller) items = items.filter((p) => eq(p.seller, q.seller!));
  if (q.brand) items = items.filter((p) => eq(p.brand, q.brand!));

  if (q.q && q.q.trim()) {
    const n = q.q.trim();
    items = items.filter(
      (p) =>
        has(p.name, n) ||
        has(p.desc, n) ||
        has(p.id, n) ||
        has(brandName(data, p.brand), n) ||
        has(sellerName(data, p.seller), n),
    );
  }

  if (q.min != null) items = items.filter((p) => p.price >= q.min!);
  if (q.max != null) items = items.filter((p) => p.price <= q.max!);
  if (q.rating != null && q.rating > 0) items = items.filter((p) => p.rating >= q.rating!);
  if (q.inStock) items = items.filter((p) => p.stock > 0);
  if (q.onSale) items = items.filter((p) => discountPct(p) > 0);

  switch (q.sort) {
    case "cheap":      return items.sort((a, b) => a.price - b.price);
    case "expensive":  return items.sort((a, b) => b.price - a.price);
    case "rating":     return items.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case "newest":     return items.sort((a, b) => b.id.localeCompare(a.id));
    case "popular":    return items.sort((a, b) => b.reviews - a.reviews);
    default:           return items.sort(
                          (a, b) => discountPct(b) - discountPct(a) || b.reviews - a.reviews,
                       );
  }
}

/** ساخت نشانی — همان ترتیب کلیدها که Querying.BuildUrl می‌سازد. */
export function buildUrl(
  basePath: string,
  cat?: string | null, brand?: string | null, seller?: string | null, q?: string | null,
  min?: number | null, max?: number | null, rating?: number | null,
  inStock?: boolean, onSale?: boolean, sort?: string,
  drop?: string,
): string {
  const parts: string[] = [];
  const add = (k: string, v: string | null | undefined, name: string) => {
    if (drop !== name && v != null && v !== "") parts.push(`${k}=${encodeURIComponent(v)}`);
  };
  add("cat", cat, "cat");
  add("brand", brand, "brand");
  add("seller", seller, "seller");
  add("q", q, "q");
  if (drop !== "min" && min != null) parts.push(`min=${min}`);
  if (drop !== "max" && max != null) parts.push(`max=${max}`);
  if (drop !== "rating" && rating != null && rating > 0) parts.push(`rating=${rating}`);
  if (drop !== "stock" && inStock) parts.push("stock=1");
  if (drop !== "sale" && onSale) parts.push("sale=1");
  if (drop !== "sort" && sort && sort !== "featured") parts.push(`sort=${sort}`);

  return parts.length ? `${basePath}?${parts.join("&")}` : basePath;
}

export const brandName = (d: ShopData, id: string) => d.brands.find((b) => b.id === id)?.name ?? "";
export const sellerName = (d: ShopData, id: string) => d.sellers.find((s) => s.id === id)?.name ?? "";
export const categoryName = (d: ShopData, id: string) => d.categories.find((c) => c.id === id)?.name ?? "";

/** متن موجودی — همان سه حالت Querying.StockLabel. */
export function stockLabel(stock: number): { cls: string; text: string } {
  if (stock === 0) return { cls: "out", text: "ناموجود" };
  if (stock <= 8) return { cls: "low", text: `تنها ${faNum(stock)} عدد` };
  return { cls: "in", text: "موجود در انبار" };
}

/** خواندن فیلترها از رشتهٔ کوئری نشانی. */
export function queryFromSearch(search: string, extra?: Partial<ProductQuery>): ProductQuery {
  const p = new URLSearchParams(search);
  const num = (k: string) => {
    const v = p.get(k);
    const n = v == null ? NaN : Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  return {
    cat: p.get("cat"),
    brand: p.get("brand"),
    seller: p.get("seller"),
    q: p.get("q"),
    min: num("min"),
    max: num("max"),
    rating: num("rating"),
    inStock: p.get("stock") === "1",
    onSale: p.get("sale") === "1",
    sort: p.get("sort") ?? "featured",
    ...extra,
  };
}

export const EXTRA_SORTS = [
  { id: "popular", label: "پرفروش‌ترین" },
  { id: "newest", label: "تازه‌ترین" },
];
