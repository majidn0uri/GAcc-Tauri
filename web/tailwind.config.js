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
      colors: {
        // توکن‌های معنایی — همه از CSS variables تغذیه می‌شوند (۹ پالت)
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        paper: "hsl(var(--paper))",
        cream: "hsl(var(--cream))",
        sand: "hsl(var(--sand))",
        line: "hsl(var(--line))",
        "line-strong": "hsl(var(--line-strong))",
        ink: "hsl(var(--ink))",
        "ink-soft": "hsl(var(--ink-soft))",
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
        warn: {
          DEFAULT: "hsl(var(--warn))",
          soft: "hsl(var(--warn-soft))"
        },
        danger: {
          DEFAULT: "hsl(var(--danger))",
          soft: "hsl(var(--danger-soft))"
        },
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
        sidebar: {
          DEFAULT: "hsl(var(--sidebar))",
          deep: "hsl(var(--sidebar-deep))",
          line: "hsl(var(--sidebar-line))",
          ink: "hsl(var(--sidebar-ink))",
          muted: "hsl(var(--sidebar-muted))",
          accent: "hsl(var(--sidebar-accent))"
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)"
      },
      boxShadow: {
        rest: "0 1px 2px -1px hsl(var(--ink) / 0.12), 0 1px 3px -2px hsl(var(--ink) / 0.08)",
        card: "0 14px 40px -24px hsl(var(--ink) / 0.32)"
      },
      fontSize: {
        "2xs": ["10.5px", "16px"]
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
