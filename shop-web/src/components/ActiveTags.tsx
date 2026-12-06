// راهنمای فایل: برچسب‌های فیلترهای فعال — آینهٔ Components/Shared/ActiveTags.razor.

import { Link } from "react-router-dom";
import { Glyph } from "./Glyph";
import { faNum, type ShopData } from "../data";
import { brandName, buildUrl, categoryName, sellerName, type ProductQuery } from "../query";

interface Props {
  data: ShopData;
  q: ProductQuery;
  basePath: string;
  lockCategory?: boolean;
  lockSeller?: boolean;
  lockSale?: boolean;
}

export function ActiveTags({ data, q, basePath, lockCategory, lockSeller, lockSale }: Props) {
  const u = (over: Partial<{
    cat: string | null; brand: string | null; seller: string | null; q: string | null;
    min: number | null; max: number | null; rating: number | null;
    inStock: boolean; onSale: boolean;
  }>) => buildUrl(
    basePath,
    lockCategory ? q.cat ?? null : over.cat !== undefined ? over.cat : q.cat ?? null,
    over.brand !== undefined ? over.brand : q.brand ?? null,
    lockSeller ? q.seller ?? null : over.seller !== undefined ? over.seller : q.seller ?? null,
    over.q !== undefined ? over.q : q.q ?? null,
    over.min !== undefined ? over.min : q.min ?? null,
    over.max !== undefined ? over.max : q.max ?? null,
    over.rating !== undefined ? over.rating : q.rating ?? null,
    over.inStock !== undefined ? over.inStock : q.inStock ?? false,
    lockSale ? true : over.onSale !== undefined ? over.onSale : q.onSale ?? false,
    q.sort,
  );

  const tags: { label: string; href: string }[] = [];

  if (q.brand) tags.push({ label: `برند: ${brandName(data, q.brand)}`, href: u({ brand: null }) });

  if (q.min != null || q.max != null) {
    const label =
      q.min != null && q.max != null ? `قیمت: ${faNum(q.min)} تا ${faNum(q.max)}`
      : q.min != null ? `از ${faNum(q.min)} تومان`
      : `تا ${faNum(q.max!)} تومان`;
    tags.push({ label, href: u({ min: null, max: null }) });
  }

  if (q.rating != null && q.rating > 0)
    tags.push({ label: `${faNum(q.rating)} ستاره و بالاتر`, href: u({ rating: null }) });

  if (q.inStock) tags.push({ label: "فقط موجود", href: u({ inStock: false }) });
  if (q.onSale && !lockSale) tags.push({ label: "فقط تخفیف‌دار", href: u({ onSale: false }) });
  if (q.seller) tags.push({ label: `فروشنده: ${sellerName(data, q.seller)}`, href: u({ seller: null }) });
  if (q.cat && !lockCategory) tags.push({ label: `دسته: ${categoryName(data, q.cat)}`, href: u({ cat: null }) });

  if (tags.length === 0) return null;

  const clearAll = buildUrl(basePath,
    lockCategory ? q.cat ?? null : null, null,
    lockSeller ? q.seller ?? null : null, q.q ?? null,
    null, null, null, false, !!lockSale, "featured");

  return (
    <div className="f-active-tags">
      {tags.map((t) => (
        <span className="tag-x" key={t.label}>
          {t.label}
          <Link to={t.href} aria-label={`حذف ${t.label}`}>
            <Glyph name="close" strokeWidth={2.6} />
          </Link>
        </span>
      ))}
      <Link className="tag-x" to={clearAll} style={{ padding: "4px 11px" }}>پاک کردن همه</Link>
    </div>
  );
}
