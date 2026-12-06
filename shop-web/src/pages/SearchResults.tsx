// راهنمای فایل: نتایج جست‌وجو — آینهٔ Components/Pages/SearchResults.razor.

import { Link, useLocation, useNavigate } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { FilterPanel } from "../components/FilterPanel";
import { ActiveTags } from "../components/ActiveTags";
import { faNum, type ShopData } from "../data";
import { EXTRA_SORTS, buildUrl, queryFromSearch, runQuery } from "../query";

export function SearchResults({ data }: { data: ShopData }) {
  const loc = useLocation();
  const nav = useNavigate();
  const q = queryFromSearch(loc.search);
  const hasQuery = !!(q.q && q.q.trim());
  const results = hasQuery ? runQuery(data, q) : [];
  const term = (q.q ?? "").trim();

  const sameTerm = (t: string) => term.toLowerCase() === t.toLowerCase();

  return (
    <>
      <div className="search-hero">
        <h1>{hasQuery ? `نتیجهٔ جست‌وجو برای «${term}»` : "جست‌وجو در بازارگاه"}</h1>
        <p className="muted num">
          {hasQuery
            ? `${faNum(results.length)} کالا پیدا شد`
            : "عبارتی بنویسید یا یکی از جست‌وجوهای پرطرفدار را بزنید."}
        </p>

        <div className="chips">
          <span>پرطرفدار:</span>
          {data.search.popular.map((t) => (
            <Link key={t} className={`chip ${sameTerm(t) ? "on" : ""}`}
              to={`/search?q=${encodeURIComponent(t)}`}>{t}</Link>
          ))}
        </div>

        {hasQuery && results.length === 0 && (
          <p className="no-hit-terms">
            «{term}» را پیدا نکردیم. املای آن را بررسی کنید یا از دسته‌بندی‌ها استفاده کنید:{" "}
            <Link to="/categories">همهٔ دسته‌ها</Link>
          </p>
        )}
      </div>

      {hasQuery && (
        <>
          <ActiveTags data={data} q={q} basePath="/search" />

          <div className="list-body">
            <FilterPanel data={data} q={q} basePath="/search" />

            <div className="list-main">
              <div className="list-top">
                <p className="list-sub num">{faNum(results.length)} کالا</p>
                <label className="sort">
                  <span>مرتب‌سازی</span>
                  <select
                    className="sort-sel"
                    value={q.sort}
                    onChange={(e) => nav(buildUrl("/search", q.cat, q.brand, q.seller, q.q,
                      q.min, q.max, q.rating, q.inStock, q.onSale, e.target.value))}
                  >
                    {[...data.sortOptions, ...EXTRA_SORTS].map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              {results.length === 0 ? (
                <div className="empty">
                  <Glyph name="search" strokeWidth={1.3} className="empty-ico" />
                  <b>چیزی پیدا نشد</b>
                  <p>فیلترها را کمتر کنید یا دستهٔ دیگری را ببینید.</p>
                  <Link className="btn-ghost" to={`/search?q=${encodeURIComponent(term)}`}>
                    حذف فیلترها
                  </Link>
                </div>
              ) : (
                <div className="p-grid">
                  {results.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
