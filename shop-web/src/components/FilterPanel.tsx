// راهنمای فایل: نوار فیلتر پیشرفته — آینهٔ Components/Shared/FilterPanel.razor.
// یک کامپوننت که چهار صفحه (فهرست، جست‌وجو، پیشنهادها، دسته، فروشنده) استفاده می‌کند.

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Glyph } from "./Glyph";
import { faNum, type ShopData } from "../data";
import { buildUrl, type ProductQuery } from "../query";

interface Props {
  data: ShopData;
  q: ProductQuery;
  basePath: string;
  lockCategory?: boolean;
  lockSeller?: boolean;
  lockSale?: boolean;
}

export function FilterPanel({ data, q, basePath, lockCategory, lockSeller, lockSale }: Props) {
  const nav = useNavigate();
  const [minText, setMinText] = useState(q.min?.toString() ?? "");
  const [maxText, setMaxText] = useState(q.max?.toString() ?? "");

  const url = (over: Partial<{
    cat: string | null; brand: string | null; seller: string | null; q: string | null;
    min: number | null; max: number | null; rating: number | null;
    inStock: boolean; onSale: boolean;
  }>) => {
    const c = lockCategory ? q.cat : over.cat !== undefined ? over.cat : q.cat ?? null;
    const s = lockSeller ? q.seller : over.seller !== undefined ? over.seller : q.seller ?? null;
    const sl = lockSale ? true : over.onSale !== undefined ? over.onSale : q.onSale ?? false;
    return buildUrl(
      basePath, c,
      over.brand !== undefined ? over.brand : q.brand ?? null,
      s,
      over.q !== undefined ? over.q : q.q ?? null,
      over.min !== undefined ? over.min : q.min ?? null,
      over.max !== undefined ? over.max : q.max ?? null,
      over.rating !== undefined ? over.rating : q.rating ?? null,
      over.inStock !== undefined ? over.inStock : q.inStock ?? false,
      sl,
      q.sort,
    );
  };

  const parse = (v: string) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  };

  const isOn = (a: string, b?: string | null) => !!b && a.toLowerCase() === b.toLowerCase();

  return (
    <aside className="filters" aria-label="فیلترها">
      <div className="f-group">
        <b>دسته‌بندی</b>
        <Link className={`f-item ${!q.cat ? "on" : ""}`} to={url({ cat: null })}>
          همه <span className="num f-cnt">{faNum(data.products.length)}</span>
        </Link>
        {data.categories.map((c) => {
          const n = data.products.filter((p) => p.category === c.id).length;
          if (n === 0) return null;
          return (
            <Link key={c.id} className={`f-item ${isOn(c.id, q.cat) ? "on" : ""}`} to={url({ cat: c.id })}>
              <Glyph name={c.icon} strokeWidth={1.7} />
              <span>{c.name}</span>
              <span className="num f-cnt">{faNum(n)}</span>
            </Link>
          );
        })}
      </div>

      <div className="f-group">
        <b>برند</b>
        {data.brands.map((b) => {
          const n = data.products.filter((p) => p.brand === b.id).length;
          return (
            <Link key={b.id} className={`f-item ${isOn(b.id, q.brand) ? "on" : ""}`}
              to={url({ brand: isOn(b.id, q.brand) ? null : b.id })}>
              <span>{b.name}</span>
              <span className="num f-cnt">{faNum(n)}</span>
            </Link>
          );
        })}
      </div>

      <div className="f-group">
        <b>محدودهٔ قیمت (تومان)</b>
        <div className="f-range">
          <input
            type="number" inputMode="numeric" placeholder="از" value={minText}
            aria-label="کمترین قیمت"
            onChange={(e) => setMinText(e.target.value)}
            onBlur={() => nav(url({ min: parse(minText) }))}
          />
          <i>تا</i>
          <input
            type="number" inputMode="numeric" placeholder="تا" value={maxText}
            aria-label="بیشترین قیمت"
            onChange={(e) => setMaxText(e.target.value)}
            onBlur={() => nav(url({ max: parse(maxText) }))}
          />
        </div>
        <Link className="f-item" to={url({ min: null, max: null })}>حذف محدوده</Link>
      </div>

      <div className="f-group">
        <b>امتیاز</b>
        <div className="f-stars">
          {[4, 3, 2, 1].map((r) => {
            const count = data.products.filter((p) => Math.floor(p.rating) === r).length;
            if (count === 0) return null;
            return (
              <Link key={r} className={`f-star ${q.rating === r ? "on" : ""}`}
                to={url({ rating: q.rating === r ? null : r })}>
                <Glyph name="star" strokeWidth={1.5} />
                <span className="num">{faNum(r)}</span>
                <span>و بالاتر</span>
                <span className="num n">{faNum(count)}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="f-group">
        <b>ویژگی‌ها</b>
        <label className="f-check">
          <input type="checkbox" checked={!!q.inStock}
            onChange={(e) => nav(url({ inStock: e.target.checked }))} />
          <span>فقط کالاهای موجود</span>
        </label>
        <label className={`f-check ${lockSale ? "off" : ""}`}
          title={lockSale ? "در صفحهٔ پیشنهادها همیشه فعال است" : undefined}>
          <input type="checkbox" checked={!!q.onSale} disabled={!!lockSale}
            onChange={(e) => nav(url({ onSale: e.target.checked }))} />
          <span>فقط تخفیف‌دارها</span>
        </label>
      </div>

      <div className="f-actions">
        <button type="button" className="f-reset"
          onClick={() => nav(buildUrl(basePath, lockCategory ? q.cat ?? null : null, null,
            lockSeller ? q.seller ?? null : null, q.q ?? null, null, null, null,
            false, !!lockSale, "featured"))}>
          حذف فیلترها
        </button>
      </div>
    </aside>
  );
}
