// راهنمای فایل: صفحهٔ اصلی — آینهٔ Components/Pages/ShopHome.razor.
// هیروی اسلایدی + پنج «زون» به ترتیب: تخفیف ویژه، پیشنهاد امروز،
// پرفروش‌ترین‌ها، داغ‌ترین‌های امروز، دسته‌بندی‌ها. کالاهای هر زون در یک
// ردیف با ۱۲ کارت و اسکرول افقی (useRail) نمایش داده می‌شوند.

import { Link } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { HeroCarousel } from "../components/HeroCarousel";
import { ProductCard } from "../components/ProductCard";
import { useRail } from "../components/ZoneRail";
import { faNum, type ShopData, type ShopProduct } from "../data";

const RAIL_SIZE = 12; // همان .Take(12) در نسخهٔ .NET

function tone(id: string): string {
  switch (id) {
    case "digital": return "var(--forest)";
    case "home": return "var(--moss)";
    case "clothing": return "var(--ink-soft)";
    case "beauty": return "var(--peach)";
    case "sport": return "var(--sage)";
    default: return "var(--lime)";
  }
}

/** درصد تخفیف — همان عددی که روی نشان کارت دیده می‌شود. */
function off(p: ShopProduct): number {
  return p.oldPrice && p.oldPrice > p.price
    ? Math.round((1 - p.price / p.oldPrice) * 100)
    : 0;
}

export function ShopHome({ data }: { data: ShopData }) {
  // تخفیف ویژه: ۱۵٪ به بالا — بیشترین تخفیف اول
  const special = data.products.filter((p) => off(p) >= 15).sort((a, b) => off(b) - off(a));
  // پیشنهاد امروز: بقیهٔ تخفیف‌دارها (زیر ۱۵٪)
  const deals = data.products.filter((p) => off(p) > 0 && off(p) < 15).sort((a, b) => off(b) - off(a));
  // پرفروش‌ترین‌ها: ۱۲ کالای پرتعدادترین نظر
  const best = [...data.products].sort((a, b) => b.reviews - a.reviews).slice(0, RAIL_SIZE);
  // داغ‌ترین‌های امروز: امتیاز ۴٫۵ به بالا با کم‌ترین موجودی (تقاضا از عرضه جلو زده)
  const hot = data.products
    .filter((p) => p.rating >= 4.5)
    .sort((a, b) => a.stock - b.stock || b.rating - a.rating)
    .slice(0, RAIL_SIZE);

  const railSpecial = useRail();
  const railDeals = useRail();
  const railBest = useRail();
  const railHot = useRail();
  const railCats = useRail();

  return (
    <>
      <HeroCarousel slides={data.heroSlides} />

      <div className="home">
        <section className={`zone is-special ${railSpecial.zoneClass}`} aria-labelledby="zone-special">
          <div className="zone-head">
            <div className="zone-title">
              <span className="zone-badge"><Glyph name="percent" strokeWidth={1.8} /></span>
              <div>
                <h2 id="zone-special">تخفیف ویژه</h2>
                <p className="zone-sub num">{faNum(special.length)} کالا با تخفیف ۱۵٪ و بیشتر</p>
              </div>
            </div>
            <div className="zone-tools">
              <Link className="sec-more" to="/deals?drop=15">
                همهٔ تخفیف‌ها <Glyph name="chevron" strokeWidth={2} />
              </Link>
              {railSpecial.nav}
            </div>
          </div>
          <div className="zone-rail" id="rail-special" ref={railSpecial.railRef} onScroll={railSpecial.onScroll}>
            {special.slice(0, RAIL_SIZE).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        <section className={`zone is-deals ${railDeals.zoneClass}`} aria-labelledby="zone-deals">
          <div className="zone-head">
            <div className="zone-title">
              <span className="zone-badge"><Glyph name="tag" strokeWidth={1.8} /></span>
              <div>
                <h2 id="zone-deals">پیشنهاد امروز</h2>
                <p className="zone-sub num">{faNum(deals.length)} کالا با تخفیف — تا اتمام موجودی</p>
              </div>
            </div>
            <div className="zone-tools">
              <Link className="sec-more" to="/deals">
                همهٔ پیشنهادها <Glyph name="chevron" strokeWidth={2} />
              </Link>
              {railDeals.nav}
            </div>
          </div>
          <div className="zone-rail" id="rail-deals" ref={railDeals.railRef} onScroll={railDeals.onScroll}>
            {deals.slice(0, RAIL_SIZE).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        <section className={`zone is-best ${railBest.zoneClass}`} aria-labelledby="zone-best">
          <div className="zone-head">
            <div className="zone-title">
              <span className="zone-badge"><Glyph name="star" strokeWidth={1.8} /></span>
              <div>
                <h2 id="zone-best">پرفروش‌ترین‌ها</h2>
                <p className="zone-sub">بر اساس تعداد فروش این ماه</p>
              </div>
            </div>
            <div className="zone-tools">
              <Link className="sec-more" to="/products?sort=popular">
                پرفروش‌ترین‌ها <Glyph name="chevron" strokeWidth={2} />
              </Link>
              {railBest.nav}
            </div>
          </div>
          <div className="zone-rail" id="rail-best" ref={railBest.railRef} onScroll={railBest.onScroll}>
            {best.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        <section className={`zone is-hot ${railHot.zoneClass}`} aria-labelledby="zone-hot">
          <div className="zone-head">
            <div className="zone-title">
              <span className="zone-badge"><Glyph name="flame" strokeWidth={1.8} /></span>
              <div>
                <h2 id="zone-hot">داغ‌ترین‌های امروز</h2>
                <p className="zone-sub">امتیاز ۴٫۵ به بالا · موجودی رو به اتمام</p>
              </div>
            </div>
            <div className="zone-tools">
              <Link className="sec-more" to="/products?sort=rating">
                همهٔ پرامتیازها <Glyph name="chevron" strokeWidth={2} />
              </Link>
              {railHot.nav}
            </div>
          </div>
          <div className="zone-rail" id="rail-hot" ref={railHot.railRef} onScroll={railHot.onScroll}>
            {hot.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        <section className={`zone is-cats ${railCats.zoneClass}`} aria-labelledby="zone-cats">
          <div className="zone-head">
            <div className="zone-title">
              <span className="zone-badge"><Glyph name="grid" strokeWidth={1.8} /></span>
              <div>
                <h2 id="zone-cats">دسته‌بندی‌ها</h2>
                <p className="zone-sub num">
                  {faNum(data.categories.length)} دسته · {faNum(data.products.length)} کالا
                </p>
              </div>
            </div>
            <div className="zone-tools">
              <Link className="sec-more" to="/categories">
                همهٔ دسته‌بندی‌ها <Glyph name="chevron" strokeWidth={2} />
              </Link>
              {railCats.nav}
            </div>
          </div>
          <div className="zone-rail" id="rail-cats" ref={railCats.railRef} onScroll={railCats.onScroll}>
            {data.categories.map((c) => (
              <Link
                key={c.id}
                className="cat-card"
                to={`/c/${c.id}`}
                style={{ "--c-tone": tone(c.id) } as React.CSSProperties}
              >
                <span className="cat-ico"><Glyph name={c.icon} strokeWidth={1.5} /></span>
                <b>{c.name}</b>
                <span className="cat-count num">{faNum(c.count)} کالا</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
