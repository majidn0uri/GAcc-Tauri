// راهنمای فایل: پیشنهادهای امروز — آینهٔ Components/Pages/Deals.razor.

import { Link, useLocation, useNavigate } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { FilterPanel } from "../components/FilterPanel";
import { ActiveTags } from "../components/ActiveTags";
import { faNum, type ShopData } from "../data";
import { buildUrl, queryFromSearch, runQuery } from "../query";

export function Deals({ data }: { data: ShopData }) {
  const loc = useLocation();
  const nav = useNavigate();
  const q = queryFromSearch(loc.search, { onSale: true });
  const results = runQuery(data, q);

  const deals = data.products.filter((p) => p.oldPrice && p.oldPrice > p.price);
  const maxDiscount = deals.length
    ? Math.max(...deals.map((p) => Math.round(((p.oldPrice! - p.price) * 100) / p.oldPrice!)))
    : 0;
  const cheapest = deals.length ? Math.min(...deals.map((p) => p.price)) : 0;
  const saved = deals.reduce((a, p) => a + ((p.oldPrice ?? p.price) - p.price), 0);

  return (
    <>
      <div className="cat-hero" style={{
        background: "linear-gradient(135deg,var(--forest),var(--forest-deep))",
        color: "var(--cream)", borderColor: "var(--forest-deep)",
      }}>
        <div>
          <h1 style={{ color: "var(--cream)" }}>پیشنهادهای امروز</h1>
          <p style={{ color: "color-mix(in srgb,var(--cream) 78%,transparent)" }}>
            {faNum(deals.length)} کالا با تخفیف — تا پایان امروز یا تا اتمام موجودی.
          </p>
          <div className="cat-hero-meta">
            <span style={{ color: "color-mix(in srgb,var(--cream) 70%,transparent)" }}>
              <b style={{ color: "var(--lime)" }} className="num">٪{faNum(maxDiscount)}</b>
              بیشترین تخفیف
            </span>
            <span style={{ color: "color-mix(in srgb,var(--cream) 70%,transparent)" }}>
              <b style={{ color: "var(--lime)" }} className="num">{faNum(cheapest)}</b>
              ارزان‌ترین (تومان)
            </span>
            <span style={{ color: "color-mix(in srgb,var(--cream) 70%,transparent)" }}>
              <b style={{ color: "var(--lime)" }} className="num">{faNum(saved)}</b>
              صرفه‌جویی کل (تومان)
            </span>
          </div>
        </div>
        <div className="cat-hero-art" style={{
          background: "color-mix(in srgb,var(--lime) 18%,transparent)",
          borderColor: "color-mix(in srgb,var(--lime) 32%,transparent)", color: "var(--lime)",
        }}>
          <Glyph name="tag" strokeWidth={1.2} />
        </div>
      </div>

      <ActiveTags data={data} q={q} basePath="/deals" lockSale />

      <div className="list-body">
        <FilterPanel data={data} q={q} basePath="/deals" lockSale />

        <div className="list-main">
          <div className="list-top">
            <p className="list-sub num">{faNum(results.length)} کالا</p>
            <label className="sort">
              <span>مرتب‌سازی</span>
              <select
                className="sort-sel"
                value={q.sort}
                onChange={(e) => nav(buildUrl("/deals", q.cat, q.brand, q.seller, q.q,
                  q.min, q.max, q.rating, q.inStock, true, e.target.value))}
              >
                <option value="featured">بیشترین تخفیف</option>
                <option value="cheap">ارزان‌ترین</option>
                <option value="expensive">گران‌ترین</option>
                <option value="rating">بیشترین امتیاز</option>
                <option value="popular">پرفروش‌ترین</option>
              </select>
            </label>
          </div>

          {results.length === 0 ? (
            <div className="empty-mini">
              <Glyph name="tag" strokeWidth={1.3} className="empty-ico" />
              <b>با این فیلترها پیشنهادی نماند</b>
              <p>فیلترها را کمتر کنید.</p>
              <Link className="btn-ghost" to="/deals">نمایش همهٔ پیشنهادها</Link>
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
