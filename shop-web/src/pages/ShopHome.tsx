// راهنمای فایل: صفحهٔ اصلی — آینهٔ Components/Pages/ShopHome.razor.
// هیروی اسلایدی + سه «زون» مستقل؛ کالاهای هر زون در یک ردیف با ۱۲ کارت
// و اسکرول افقی (ZoneRail) نمایش داده می‌شوند.

import { Link } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { HeroCarousel } from "../components/HeroCarousel";
import { ProductCard } from "../components/ProductCard";
import { useRail } from "../components/ZoneRail";
import { faNum, type ShopData } from "../data";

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

export function ShopHome({ data }: { data: ShopData }) {
  const deals = data.products.filter((p) => p.oldPrice != null && p.oldPrice > p.price);
  const best = [...data.products].sort((a, b) => b.reviews - a.reviews);

  const railDeals = useRail();
  const railBest = useRail();
  const railCats = useRail();

  return (
    <>
      <HeroCarousel slides={data.heroSlides} />

      <div className="home">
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
            {best.slice(0, RAIL_SIZE).map((p) => <ProductCard key={p.id} product={p} />)}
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
