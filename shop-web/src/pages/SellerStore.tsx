// راهنمای فایل: صفحهٔ اختصاصی فروشنده — آینهٔ Components/Pages/SellerStore.razor.

import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { FilterPanel } from "../components/FilterPanel";
import { ActiveTags } from "../components/ActiveTags";
import { faNum, faOneDecimal, type ShopData } from "../data";
import { buildUrl, queryFromSearch, runQuery } from "../query";

export function SellerStore({ data }: { data: ShopData }) {
  const { id } = useParams();
  const loc = useLocation();
  const nav = useNavigate();

  const seller = data.sellers.find((s) => s.id === id);
  if (!seller) {
    return (
      <div className="empty">
        <b>این فروشنده پیدا نشد</b>
        <p>ممکن است نشانی اشتباه باشد.</p>
        <Link className="btn-primary" to="/products">همهٔ کالاها</Link>
      </div>
    );
  }

  const basePath = `/seller/${id}`;
  const q = queryFromSearch(loc.search, { seller: id });
  const results = runQuery(data, q);

  return (
    <>
      <div className="seller-hero">
        <span className="seller-logo" style={{ "--s-tone": seller.tone } as React.CSSProperties}>
          <Glyph name={seller.glyph} strokeWidth={1.4} />
        </span>
        <div className="seller-id">
          <h1>
            {seller.name}
            {seller.verified && (
              <span className="badge-ver"><Glyph name="shield" strokeWidth={2.2} />هویت تأییدشده</span>
            )}
          </h1>
          <p>{seller.about}</p>
        </div>
        <div className="seller-stats">
          <div><b className="num">{faOneDecimal(seller.rating)}</b><span>امتیاز</span></div>
          <div><b className="num">{faNum(seller.sales)}</b><span>فروش موفق</span></div>
          <div><b className="num">٪{faNum(seller.reply)}</b><span>پاسخ‌گویی</span></div>
          <div><b>{seller.since}</b><span>عضو از</span></div>
          <div><b>{seller.city}</b><span>شهر</span></div>
        </div>
      </div>

      <ActiveTags data={data} q={q} basePath={basePath} lockSeller />

      <div className="list-body">
        <FilterPanel data={data} q={q} basePath={basePath} lockSeller />

        <div className="list-main">
          <div className="list-top">
            <p className="list-sub num">{faNum(results.length)} کالا از {seller.name}</p>
            <label className="sort">
              <span>مرتب‌سازی</span>
              <select
                className="sort-sel"
                value={q.sort}
                onChange={(e) => nav(buildUrl(basePath, q.cat, q.brand, id, q.q,
                  q.min, q.max, q.rating, q.inStock, q.onSale, e.target.value))}
              >
                <option value="featured">پیشنهاد ما</option>
                <option value="cheap">ارزان‌ترین</option>
                <option value="expensive">گران‌ترین</option>
                <option value="rating">بیشترین امتیاز</option>
                <option value="popular">پرفروش‌ترین</option>
              </select>
            </label>
          </div>

          {results.length === 0 ? (
            <div className="empty-mini">
              <Glyph name="search" strokeWidth={1.3} className="empty-ico" />
              <b>با این فیلترها چیزی از این فروشنده نماند</b>
              <p>فیلترها را کمتر کنید.</p>
              <Link className="btn-ghost" to={basePath}>حذف فیلترها</Link>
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
