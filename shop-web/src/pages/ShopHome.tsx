// راهنمای فایل: صفحهٔ اصلی — آینهٔ Components/Pages/ShopHome.razor.
// ترتیب: هیرو ۵ اسلایدی → تخفیف ویژه → ۲ بنر ساید به ساید → پیشنهاد امروز
// → ۳ بنر → پرفروش‌ترین‌ها → ۲ بنر → داغ‌ترین‌های امروز → هیروی پایانی.

import { Fragment } from "react";
import { Glyph } from "../components/Glyph";
import { HeroCarousel } from "../components/HeroCarousel";
import { CompactHero } from "../components/CompactHero";
import { ProductCard } from "../components/ProductCard";
import { useRail } from "../components/ZoneRail";
import { faNum, type ShopData, type ShopProduct } from "../data";

const RAIL_SIZE = 12; // همان .Take(12) در نسخهٔ .NET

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
  // داغ‌ترین‌های امروز: امتیاز ۴٫۵ به بالا با کم‌ترین موجودی
  const hot = data.products
    .filter((p) => p.rating >= 4.5)
    .sort((a, b) => a.stock - b.stock || b.rating - a.rating)
    .slice(0, RAIL_SIZE);

  const banners = data.banners ?? [];

  const railSpecial = useRail();
  const railDeals = useRail();
  const railBest = useRail();
  const railHot = useRail();

  // چیدمان از تنظیمات مدیر می‌آید؛ اگر نبود، همین ترتیب پیش‌فرض قبلی.
  const sections = data.site?.home?.sections ?? [
    { id: "special", on: true },
    { id: "banners-a", on: true, variant: "half" },
    { id: "deals", on: true },
    { id: "banners-b", on: true },
    { id: "best", on: true },
    { id: "banners-c", on: true },
    { id: "hot", on: true },
    { id: "hero-bottom", on: true },
  ];

  const zone = (id: "special" | "deals" | "best" | "hot") => {
    switch (id) {
      case "special":
        return (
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
                <a className="sec-more" href="/deals?drop=15">
                  همهٔ تخفیف‌ها <Glyph name="chevron" strokeWidth={2} />
                </a>
                {railSpecial.nav}
              </div>
            </div>
            <div className="zone-rail" id="rail-special" ref={railSpecial.railRef} onScroll={railSpecial.onScroll}>
              {special.slice(0, RAIL_SIZE).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        );
      case "deals":
        return (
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
                <a className="sec-more" href="/deals">
                  همهٔ پیشنهادها <Glyph name="chevron" strokeWidth={2} />
                </a>
                {railDeals.nav}
              </div>
            </div>
            <div className="zone-rail" id="rail-deals" ref={railDeals.railRef} onScroll={railDeals.onScroll}>
              {deals.slice(0, RAIL_SIZE).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        );
      case "best":
        return (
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
                <a className="sec-more" href="/products?sort=popular">
                  پرفروش‌ترین‌ها <Glyph name="chevron" strokeWidth={2} />
                </a>
                {railBest.nav}
              </div>
            </div>
            <div className="zone-rail" id="rail-best" ref={railBest.railRef} onScroll={railBest.onScroll}>
              {best.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        );
      case "hot":
        return (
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
                <a className="sec-more" href="/products?sort=rating">
                  همهٔ پرامتیازها <Glyph name="chevron" strokeWidth={2} />
                </a>
                {railHot.nav}
              </div>
            </div>
            <div className="zone-rail" id="rail-hot" ref={railHot.railRef} onScroll={railHot.onScroll}>
              {hot.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        );
    }
  };

  /** بلوک‌های بین‌زونی — هر کدام یک برش از بنرها. */
  const bannerBlock = (id: string) => {
    switch (id) {
      case "banners-a": return <CompactHero banners={banners.slice(0, 2)} variant="half" />;
      case "banners-b": return <CompactHero banners={banners.slice(2, 5)} />;
      case "banners-c": return <CompactHero banners={banners.slice(5, 7)} />;
      default: return null;
    }
  };

  const shown = sections.filter((x) => x.on !== false);

  return (
    <>
      <HeroCarousel slides={data.heroSlides} headingLevel={1} />

      <div className="home">
        {shown
          .filter((x) => x.id !== "hero-bottom")
          .map((x) =>
            x.id.startsWith("banners-")
              ? <Fragment key={x.id}>{bannerBlock(x.id)}</Fragment>
              : <Fragment key={x.id}>{zone(x.id as "special" | "deals" | "best" | "hot")}</Fragment>,
          )}
      </div>

      {shown.some((x) => x.id === "hero-bottom") && (
        <HeroCarousel slides={data.heroSlides} headingLevel={2} />
      )}
    </>
  );
}
