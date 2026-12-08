// راهنمای فایل: مدل دادهٔ فروشگاه — آینهٔ Data/ShopCatalog.cs در نسخهٔ Blazor.
// داده از /data/shop.json خوانده می‌شود؛ همان فایلی که نسخهٔ .NET هم سرو می‌کند.

import { useEffect, useState } from "react";

export interface ShopStore {
  name: string;
  tagline: string;
  currency: string;
  phone: string;
  email: string;
  address: string;
}

export interface HeroStat { value: string; label: string }

export interface HeroSlide {
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCta: string;
  primaryHref: string;
  secondaryCta: string;
  secondaryHref: string;
  ctaTone: string;
  glyph: string;
  stats: { value: string; label: string }[];
}

export interface ShopHero {
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  stats: HeroStat[];
}

export interface Banner {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  tone: string;
  glyph: string;
}

export interface SiteTheme {
  palette: string;
  radiusCard: number;
  radiusSurface: number;
}

export interface HomeSection {
  id: string;
  on: boolean;
  variant?: string;
}

export interface SiteSettings {
  theme: SiteTheme;
  home: { sections: HomeSection[] };
}

export interface ShopCategory { id: string; name: string; icon: string; count: number }

export interface ShopProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  rating: number;
  reviews: number;
  color: string;
  glyph: string;
  desc: string;
  brand: string;
  seller: string;
  stock: number;
}

export interface ShopBrand { id: string; name: string; glyph: string }

export interface ShopSeller {
  id: string; name: string; city: string; rating: number; sales: number;
  since: string; reply: number; verified: boolean; tone: string; glyph: string; about: string;
}

export interface ShippingMethod { id: string; label: string; note: string; fee: number; freeOver: number | null }
export interface PaymentMethod { id: string; label: string; note: string; glyph: string }
export interface ShopCheckout { shippingMethods: ShippingMethod[]; paymentMethods: PaymentMethod[] }

export interface ShopAddress { id: string; title: string; text: string; phone: string; zip: string }
export interface ShopAccount {
  name: string; initials: string; email: string; phone: string; memberSince: string;
  addresses: ShopAddress[];
}

export interface SortOption { id: string; label: string }

export interface FooterColumn { title: string; links: string[] }

export interface ShopFooter { about: string; columns: FooterColumn[]; trust: string[] }

export interface ShopData {
  store: ShopStore;
  hero: ShopHero;
  heroSlides: HeroSlide[];
  banners: Banner[];
  site: SiteSettings;
  categories: ShopCategory[];
  products: ShopProduct[];
  sortOptions: SortOption[];
  footer: ShopFooter;
  brands: ShopBrand[];
  sellers: ShopSeller[];
  search: { popular: string[] };
  checkout: ShopCheckout;
  account: ShopAccount;
}

/** درصد تخفیف — همان فرمول ShopProduct.DiscountPercent در .NET. */
export function discountPercent(p: ShopProduct): number | null {
  if (p.oldPrice != null && p.oldPrice > 0 && p.oldPrice > p.price) {
    return Math.round(((p.oldPrice - p.price) * 100) / p.oldPrice);
  }
  return null;
}

/** ارقام فارسی با جداکنندهٔ «٬» — همان خروجی Num.Fa در .NET. */
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
export function faNum(value: number): string {
  const sign = value < 0 ? "−" : "";
  const raw = Math.abs(Math.trunc(value)).toString();
  const grouped = raw.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  return (
    sign +
    grouped.replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)])
  );
}

/** مثلاً ۴٫۶ — همان Num.OneDecimal در .NET. */
export function faOneDecimal(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  const whole = Math.floor(rounded);
  const tenth = Math.round((rounded - whole) * 10);
  return faNum(whole) + "٫" + tenth.toString().replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** خواندن یک‌بارِ کاتالوگ؛ در کل عمر صفحه کش می‌شود. */
let cache: ShopData | null = null;
let pending: Promise<ShopData> | null = null;

export function useShopData(): ShopData | null {
  const [data, setData] = useState<ShopData | null>(cache);

  useEffect(() => {
    if (cache) { setData(cache); return; }
    if (!pending) {
      pending = fetch("/data/shop.json")
        .then((r) => r.json())
        .then((json: ShopData) => { cache = json; return json; });
    }
    let alive = true;
    pending.then((d) => { if (alive) setData(d); });
    return () => { alive = false; };
  }, []);

  return data;
}
