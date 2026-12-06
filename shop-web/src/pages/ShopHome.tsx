// راهنمای فایل: صفحهٔ اصلی — آینهٔ Components/Pages/ShopHome.razor.
// همان ترتیب بخش‌ها، همان متن‌ها، همان کلاس‌ها.

import { Link } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { faNum, faOneDecimal, type ShopData, type ShopProduct } from "../data";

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
  const featured: ShopProduct[] = data.products
    .filter((p) => p.oldPrice != null && p.oldPrice > p.price)
    .slice(0, 8);
  const best = [...data.products].sort((a, b) => b.reviews - a.reviews).slice(0, 8);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-eyebrow">{data.hero.eyebrow}</span>
          <h1 className="hero-title">{data.hero.title}</h1>
          <p className="hero-sub">{data.hero.subtitle}</p>
          <div className="hero-cta">
            <Link className="btn-primary" to="/products">{data.hero.primaryCta}</Link>
            <Link className="btn-ghost" to="/products?sort=cheap">{data.hero.secondaryCta}</Link>
          </div>
          <dl className="hero-stats">
            {data.hero.stats.map((s) => (
              <div className="hero-stat" key={s.label}>
                <dt className="num">{s.value}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-blob"></span>
          <span className="hero-blob b2"></span>
          <Glyph name="cart" strokeWidth={1.1} className="hero-glyph" />
        </div>
      </section>

      <section className="sec">
        <div className="sec-head">
          <h2>دسته‌بندی‌ها</h2>
          <Link className="sec-more" to="/categories">
            همهٔ دسته‌بندی‌ها <Glyph name="chevron" strokeWidth={2} />
          </Link>
        </div>
        <div className="cat-grid">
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

      <section className="sec">
        <div className="sec-head">
          <h2>پیشنهاد امروز</h2>
          <Link className="sec-more" to="/products?sort=cheap">
            ارزان‌ترین‌ها <Glyph name="chevron" strokeWidth={2} />
          </Link>
        </div>
        <div className="p-grid">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="sec">
        <div className="sec-head">
          <h2>فروشندگان برگزیده</h2>
          <Link className="sec-more" to="/products">
            همهٔ کالاها <Glyph name="chevron" strokeWidth={2} />
          </Link>
        </div>
        <div className="seller-row">
          {data.sellers.map((s) => (
            <Link className="seller-chip" to={`/seller/${s.id}`} key={s.id}>
              <span className="seller-chip-logo" style={{ "--s-tone": s.tone } as React.CSSProperties}>
                <Glyph name={s.glyph} strokeWidth={1.5} />
              </span>
              <span className="seller-chip-txt">
                <b>
                  {s.name}
                  {s.verified && <Glyph name="shield" strokeWidth={2.2} className="ver" />}
                </b>
                <span className="num">{faOneDecimal(s.rating)} · {faNum(s.sales)} فروش</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="sec">
        <div className="sec-head">
          <h2>پرفروش‌ترین‌ها</h2>
          <Link className="sec-more" to="/products?sort=rating">
            بیشترین امتیاز <Glyph name="chevron" strokeWidth={2} />
          </Link>
        </div>
        <div className="p-grid">
          {best.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </>
  );
}
