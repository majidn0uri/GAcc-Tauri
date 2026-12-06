// راهنمای فایل: نوار هیرو اسلایدی — آینهٔ Components/Shared/HeroCarousel.razor.
// تعویض خودکار هر ۷ ثانیه، دکمه‌های چپ/راست، نقطه‌ها، و شمارنده.
// هر تغییر تعاملی (کلیک) شمارش خودکار را از نو شروع می‌کند.
// متن‌ها از shop.json (کلید heroSlides) می‌آیند؛ هیچ متنی اینجا hardcode نشود.

import { useCallback, useEffect, useRef, useState } from "react";
import { Glyph } from "./Glyph";
import { faNum, type HeroSlide } from "../data";

/** فاصلهٔ تعویض خودکار — همان ۷۰۰۰ میلی‌ثانیه در HeroCarousel.razor. */
const INTERVAL_MS = 7000;

export function HeroCarousel({ slides, headingLevel = 1 }: { slides: HeroSlide[]; headingLevel?: 1 | 2 }) {
  const [index, setIndex] = useState(0);
  const timer = useRef<number | null>(null);

  const count = slides.length;

  const arm = useCallback(() => {
    if (timer.current != null) window.clearInterval(timer.current);
    if (count <= 1) return;
    timer.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, INTERVAL_MS);
  }, [count]);

  const goTo = useCallback(
    (i: number) => {
      const n = count || 1;
      setIndex(((i % n) + n) % n);
      arm(); // با کلیک دستی، شمارش از نو
    },
    [count, arm],
  );

  useEffect(() => {
    arm();
    return () => {
      if (timer.current != null) window.clearInterval(timer.current);
    };
  }, [arm]);

  if (count === 0) return null;

  return (
    <section
      className="hero hero-slider"
      aria-roledescription="carousel"
      aria-label="پیشنهادهای ویژهٔ بازارگاه"
    >
      <div className="hero-track">
        {slides.map((slide, i) => (
          <div
            className={`hero-slide ${i === index ? "on" : ""}`}
            key={slide.title}
            aria-hidden={i === index ? "false" : "true"}
          >
            <div className="hero-copy">
              <span className="hero-eyebrow">{slide.eyebrow}</span>
              {i !== index
                ? <div className="hero-title">{slide.title}</div>
                : headingLevel === 1
                  ? <h1 className="hero-title">{slide.title}</h1>
                  : <h2 className="hero-title">{slide.title}</h2>}
              <p className="hero-sub">{slide.subtitle}</p>
              <div className="hero-cta">
                <a className="btn-primary" href={slide.primaryHref}>{slide.primaryCta}</a>
                <a className="btn-ghost" href={slide.secondaryHref}>{slide.secondaryCta}</a>
              </div>
              <dl className="hero-stats">
                {slide.stats.map((st) => (
                  <div className="hero-stat" key={st.label}>
                    <dt className="num">{st.value}</dt>
                    <dd>{st.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="hero-art" aria-hidden="true">
              <span className="hero-blob"></span>
              <span className="hero-blob b2"></span>
              <Glyph name={slide.glyph} strokeWidth={1.1} className="hero-glyph" />
            </div>
          </div>
        ))}
      </div>

      <button type="button" className="hero-arrow prev" aria-label="اسلاید قبلی" onClick={() => goTo(index - 1)}>
        <Glyph name="chevron" strokeWidth={2.2} />
      </button>
      <button type="button" className="hero-arrow next" aria-label="اسلاید بعدی" onClick={() => goTo(index + 1)}>
        <Glyph name="chevron" strokeWidth={2.2} />
      </button>

      <div className="hero-dots" role="tablist" aria-label="انتخاب اسلاید">
        {slides.map((slide, i) => (
          <button
            type="button"
            className={`hero-dot ${i === index ? "on" : ""}`}
            key={slide.title}
            role="tab"
            aria-selected={i === index ? "true" : "false"}
            aria-label={`اسلاید ${faNum(i + 1)}`}
            onClick={() => goTo(i)}
          ></button>
        ))}
      </div>

      <span className="hero-count num">
        {faNum(index + 1)} / {faNum(count)}
      </span>
    </section>
  );
}
