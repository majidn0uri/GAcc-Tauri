// راهنمای فایل: صفحهٔ دسته‌بندی — آینهٔ Components/Pages/CategoryLanding.razor.

import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { FilterPanel } from "../components/FilterPanel";
import { ActiveTags } from "../components/ActiveTags";
import { faNum, type ShopData } from "../data";
import { EXTRA_SORTS, buildUrl, queryFromSearch, runQuery } from "../query";

const TONE: Record<string, string> = {
  digital: "var(--forest)", home: "var(--moss)", clothing: "var(--ink-soft)",
  beauty: "var(--peach)", sport: "var(--sage)", office: "var(--lime)",
};

const BLURB: Record<string, string> = {
  digital: "گوشی، لپ‌تاپ، هدفون و لوازم جانبی — اصل با گارانتی معتبر و امکان مرجوعی هفت‌روزه.",
  home: "از چراغ رومیزی تا ماشین قهوه — چیزهایی که خانه را خانه می‌کنند.",
  clothing: "پوشاک، کیف و کفش برای هر فصل، با راهنمای دقیق اندازه.",
  beauty: "مراقبت پوست، آرایش و سلامت — با اصالت تضمین‌شده.",
  sport: "تجهیزات تمرین، کمپینگ و سفر برای هر سطح و هر بودجه.",
  office: "دفتر، خودکار، پرینتر و میز — برای کار و درس.",
};

export function CategoryLanding({ data }: { data: ShopData }) {
  const { id } = useParams();
  const loc = useLocation();
  const nav = useNavigate();

  const cat = data.categories.find((c) => c.id === id);
  if (!cat) {
    return (
      <div className="empty">
        <b>این دسته پیدا نشد</b>
        <p>ممکن است نشانی اشتباه باشد.</p>
        <Link className="btn-primary" to="/categories">همهٔ دسته‌بندی‌ها</Link>
      </div>
    );
  }

  const basePath = `/c/${id}`;
  const q = queryFromSearch(loc.search, { cat: id });
  const results = runQuery(data, q);

  const items = data.products.filter((p) => p.category === id);
  const minPrice = items.length ? Math.min(...items.map((p) => p.price)) : 0;
  const brandCount = new Set(items.map((p) => p.brand)).size;
  const onSale = items.filter((p) => p.oldPrice && p.oldPrice > p.price).length;

  return (
    <>
      <div className="cat-hero">
        <div>
          <h1>{cat.name}</h1>
          <p>{BLURB[cat.id] ?? ""}</p>
          <div className="cat-hero-meta">
            <span><b className="num">{faNum(items.length)}</b>کالا</span>
            <span><b className="num">{faNum(minPrice)}</b>ارزان‌ترین (تومان)</span>
            <span><b className="num">{faNum(brandCount)}</b>برند</span>
            <span><b className="num">{faNum(onSale)}</b>تخفیف‌دار</span>
          </div>
        </div>
        <div className="cat-hero-art" style={{ "--c-tone": TONE[cat.id] } as React.CSSProperties}>
          <Glyph name={cat.icon} strokeWidth={1.2} />
        </div>
      </div>

      <ActiveTags data={data} q={q} basePath={basePath} lockCategory />

      <div className="list-body">
        <FilterPanel data={data} q={q} basePath={basePath} lockCategory />

        <div className="list-main">
          <div className="list-top">
            <p className="list-sub num">{faNum(results.length)} کالا</p>
            <label className="sort">
              <span>مرتب‌سازی</span>
              <select
                className="sort-sel"
                value={q.sort}
                onChange={(e) => nav(buildUrl(basePath, id, q.brand, q.seller, q.q,
                  q.min, q.max, q.rating, q.inStock, q.onSale, e.target.value))}
              >
                {[...data.sortOptions, ...EXTRA_SORTS].map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          {results.length === 0 ? (
            <div className="empty-mini">
              <Glyph name="search" strokeWidth={1.3} className="empty-ico" />
              <b>با این فیلترها چیزی نماند</b>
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
