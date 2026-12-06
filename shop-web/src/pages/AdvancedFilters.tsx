// راهنمای فایل: فیلترهای پیشرفته — آینهٔ Components/Pages/AdvancedFilters.razor.

import { Link, useLocation, useNavigate } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { FilterPanel } from "../components/FilterPanel";
import { ActiveTags } from "../components/ActiveTags";
import { faNum, type ShopData } from "../data";
import { EXTRA_SORTS, buildUrl, queryFromSearch, runQuery } from "../query";

function activeCount(q: ReturnType<typeof queryFromSearch>): number {
  let n = 0;
  if (q.brand) n++;
  if (q.min != null || q.max != null) n++;
  if (q.rating != null && q.rating > 0) n++;
  if (q.inStock) n++;
  if (q.onSale) n++;
  if (q.seller) n++;
  return n;
}

export function AdvancedFilters({ data }: { data: ShopData }) {
  const loc = useLocation();
  const nav = useNavigate();
  const q = queryFromSearch(loc.search);
  const results = runQuery(data, q);
  const n = activeCount(q);

  return (
    <>
      <div className="list-head">
        <div>
          <h1 className="list-title">فیلترهای پیشرفته</h1>
          <p className="list-sub num">
            {faNum(results.length)} کالا
            {n > 0 && <> · {faNum(n)} فیلتر فعال</>}
          </p>
        </div>
        <div className="list-tools">
          <label className="sort">
            <span>مرتب‌سازی</span>
            <select
              className="sort-sel"
              value={q.sort}
              onChange={(e) => nav(buildUrl("/filters", q.cat, q.brand, q.seller, q.q,
                q.min, q.max, q.rating, q.inStock, q.onSale, e.target.value))}
            >
              {[...data.sortOptions, ...EXTRA_SORTS].map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <ActiveTags data={data} q={q} basePath="/filters" />

      <div className="list-body">
        <FilterPanel data={data} q={q} basePath="/filters" />

        <div className="list-main">
          {results.length === 0 ? (
            <div className="empty">
              <Glyph name="sliders" strokeWidth={1.3} className="empty-ico" />
              <b>با این فیلترها چیزی نماند</b>
              <p>یکی از فیلترها را بردارید یا همه را پاک کنید.</p>
              <Link className="btn-ghost" to="/filters">پاک کردن فیلترها</Link>
            </div>
          ) : (
            <div className="p-grid">
              {results.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
