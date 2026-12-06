// راهنمای فایل: هیروی تک‌اسلایدی فشرده — آینهٔ Components/Shared/CompactHero.razor.
// بدون اسلاید/دکمه/نقطه؛ ریشه‌اش .hero-compact است تا لوکیتورهای .hero-slider
// (هیروی اصلی) دست نخورند. یک بنر = تمام‌عرض، چند بنر = ساید به ساید.

import { Glyph } from "./Glyph";
import type { Banner } from "../data";

export function CompactHero({ banners, variant = "" }: { banners: Banner[]; variant?: string }) {
  if (banners.length === 0) return null;

  if (banners.length === 1) {
    const b = banners[0];
    return (
      <section className="hero-compact" aria-label={b.eyebrow}>
        <div className={`hero-compact-inner tone-${b.tone}`}>
          <div className="hero-compact-copy">
            <span className="hc-eyebrow">{b.eyebrow}</span>
            <h2 className="hc-title">{b.title}</h2>
            <p className="hc-sub">{b.subtitle}</p>
            <a className="hc-cta" href={b.href}>{b.cta}</a>
          </div>
          <div className="hc-art" aria-hidden="true"><Glyph name={b.glyph} strokeWidth={1.2} /></div>
        </div>
      </section>
    );
  }

  return (
    <div className={`banner-row ${variant ? `is-${variant}` : ""}`} data-cols={banners.length}>
      {banners.map((b) => (
        <section className="hero-compact" aria-label={b.eyebrow} key={b.title}>
          <div className={`hero-compact-inner tone-${b.tone}`}>
            <div className="hero-compact-copy">
              <span className="hc-eyebrow">{b.eyebrow}</span>
              <h3 className="hc-title">{b.title}</h3>
              <p className="hc-sub">{b.subtitle}</p>
              <a className="hc-cta" href={b.href}>{b.cta}</a>
            </div>
            <div className="hc-art" aria-hidden="true"><Glyph name={b.glyph} strokeWidth={1.2} /></div>
          </div>
        </section>
      ))}
    </div>
  );
}
