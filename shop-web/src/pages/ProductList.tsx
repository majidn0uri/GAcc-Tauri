// راهنمای فایل: فهرست محصولات — آینهٔ Components/Pages/ShopList.razor.
// فیلترها در نشانی می‌مانند تا لینک قابل اشتراک باشد.

import { Link, useLocation, useNavigate } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { FilterPanel } from "../components/FilterPanel";
import { ActiveTags } from "../components/ActiveTags";
import { faNum, type ShopData } from "../data";
import { EXTRA_SORTS, buildUrl, queryFromSearch, runQuery } from "../query";

export function ProductList({ data }: { data: ShopData }) {
  const nav = useNavigate();
  const loc = useLocation();
  const q = queryFromSearch(loc.search);
  const results = runQuery(data, q);

  const allSorts = [...data.sortOptions, ...EXTRA_SORTS];

  return (
    <>
      <div className="list-head">
        <div>
          <h1 className="list-title">فهرست کالاها</h1>
          <p className="list-sub num">{faNum(results.length)} از {faNum(data.products.length)} کالا</p>
        </div>
        <div className="list-tools">
          <label className="sort">
            <span>مرتب‌سازی</span>
            <select
              className="sort-sel"
              value={q.sort}
              onChange={(e) =>
                nav(buildUrl("/products", q.cat, q.brand, q.seller, q.q,
                  q.min, q.max, q.rating, q.inStock, q.onSale, e.target.value))}
            >
              {allSorts.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <ActiveTags data={data} q={q} basePath="/products" />

      <div className="list-body">
        <FilterPanel data={data} q={q} basePath="/products" />

        <div className="list-main">
          {results.length === 0 ? (
            <div className="empty">
              <Glyph name="search" strokeWidth={1.3} className="empty-ico" />
              <b>چیزی پیدا نشد</b>
              <p>فیلترها را کمتر کنید یا عبارت دیگری را امتحان کنید.</p>
              <Link className="btn-ghost" to="/products">نمایش همهٔ کالاها</Link>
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
