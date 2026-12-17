/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem"
    },
    extend: {
      fontFamily: {
        sans: ["Vazirmatn", "IRANSans", "Segoe UI", "Tahoma", "sans-serif"]
      },
      /**
       * رنگ‌ها همه از CSS variables می‌آیند و آن متغیرها با
       * tools/gen-theme-css.py مستقیماً از CSS اصلی .NET ساخته می‌شوند.
       * فرمت «H S% L%» است، پس اینجا hsl(var(--x)) درست کار می‌کند و
       * می‌توان با /50 آلفا اضافه کرد: hsl(var(--paper) / .5)
       */
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground, var(--ink)))",

        paper: "hsl(var(--paper))",
        cream: "hsl(var(--cream))",
        sand: "hsl(var(--sand))",
        line: "hsl(var(--line))",
        "line-strong": "hsl(var(--line-strong))",
        ink: {
          DEFAULT: "hsl(var(--ink))",
          soft: "hsl(var(--ink-soft))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        forest: {
          DEFAULT: "hsl(var(--forest))",
          deep: "hsl(var(--forest-deep))"
        },
        lime: {
          DEFAULT: "hsl(var(--lime))",
          soft: "hsl(var(--lime-soft))"
        },
        moss: "hsl(var(--moss))",
        sage: "hsl(var(--sage))",
        mint: "hsl(var(--mint))",

        // سه توکنی که در نسخهٔ قبل جا افتاده بود
        info: {
          DEFAULT: "hsl(var(--info))",
          soft: "hsl(var(--info-soft))"
        },
        warn: {
          DEFAULT: "hsl(var(--warn))",
          soft: "hsl(var(--warn-soft))"
        },
        danger: {
          DEFAULT: "hsl(var(--danger))",
          soft: "hsl(var(--danger-soft))"
        },
        peach: "hsl(var(--peach))",

        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))"
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },

        /**
         * سایدبار: همیشه از پالت مستقل --side-* استفاده می‌کند.
         * این پالت در هر تم جدا مقدار می‌گیرد (html[data-theme=X] .f-side)
         * — همان معماری cascade نسخهٔ اصلی .NET.
         */
        sidebar: {
          DEFAULT: "hsl(var(--side-paper))",
          deep: "hsl(var(--side-paper))",
          cream: "hsl(var(--side-cream))",
          mint: "hsl(var(--side-mint))",
          line: "hsl(var(--side-line))",
          border: "hsl(var(--side-border))",
          ink: "hsl(var(--side-ink))",
          "ink-soft": "hsl(var(--side-ink-soft))",
          muted: "hsl(var(--side-muted))",
          accent: "hsl(var(--side-accent))",
          "accent-deep": "hsl(var(--side-accent-deep))",
          sage: "hsl(var(--side-sage))",
          hover: "hsl(var(--side-hover))",
          "lime-soft": "hsl(var(--side-lime-soft))",
          foot: "hsl(var(--side-foot))",
          caret: "hsl(var(--side-caret))",
          placeholder: "hsl(var(--side-placeholder))",
          menu: "hsl(var(--side-menu))",
          "badge-ink": "hsl(var(--side-badge-ink))",
          track: "hsl(var(--side-track))",
          thumb: "hsl(var(--side-thumb))",
          "thumb-hover": "hsl(var(--side-thumb-hover))",
          // ── دو گرادیان سایدبار ─────────────────────────────────────────
          // .NET این‌ها را LinearGradientBrush تعریف می‌کند و themes.css هم
          // از قبل تولیدشان می‌کند؛ فقط این‌جا اعلام نشده بودند، پس کد
          // مجبور می‌شد رنگ تک‌رنگ بگذارد و «آیتم فعال» تخت دیده می‌شد.
          //   ActiveItemGradient : #39421F → #464F28  (آیتم فعال درخت)
          //   SideBadgeGradient  : #4E6A18 → #3D5412  (badge واحد)
          "active-0": "hsl(var(--side-active-0))",
          "active-1": "hsl(var(--side-active-1))",
          "badge-0": "hsl(var(--side-badge-0))",
          "badge-1": "hsl(var(--side-badge-1))"
        }
      },
      borderRadius: {
        lg: "var(--radius-card)",
        md: "var(--radius-control)",
        sm: "calc(var(--radius-control) - 2px)",
        xl: "calc(var(--radius-card) + 6px)"
      },
      boxShadow: {
        // عیناً همان سایه‌های نسخهٔ اصلی (مقادیر در CSS تم‌ها)
        rest: "var(--shadow-rest)",
        card: "var(--shadow-card)"
      },
      fontSize: {
        "2xs": ["0.65625rem", "1.5238095238"]
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" }
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        },
        "menu-in": {
          from: { opacity: "0", transform: "translateY(-3px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        },
        "dialog-in": {
          from: { opacity: "0", transform: "translateY(8px) scale(0.985)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" }
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" }
        }
      },
      animation: {
        "fade-in": "fade-in 160ms ease-out",
        "slide-up": "slide-up 200ms ease-out",
        "menu-in": "menu-in 140ms ease-out",
        "dialog-in": "dialog-in 180ms ease-out"
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
};
