// راهنمای فایل: پوستهٔ مشترک فروشگاه — آینهٔ Components/Layout/ShopLayout.razor.
// هدر چسبان با لوگو، جست‌وجو، دسته‌ها و شمارندهٔ سبد؛ فوتر با ستون‌ها و نشان‌های اعتماد.

import { FormEvent, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Glyph } from "./Glyph";
import { cart, useCartVersion } from "../cart";
import { faNum, type ShopData } from "../data";

export function ShopLayout({ data }: { data: ShopData }) {
  useCartVersion();
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  const count = cart.count();

  const isHome = loc.pathname === "/";
  const cat = new URLSearchParams(loc.search).get("cat");
  const onProducts = loc.pathname.startsWith("/products");

  function submit(e: FormEvent) {
    e.preventDefault();
    const t = q.trim();
    nav(t ? `/products?q=${encodeURIComponent(t)}` : "/products");
  }

  return (
    <div className="shop">
      <header className="sh-head">
        <div className="sh-bar">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">◈</span>
            <span className="brand-text">{data.store.name}</span>
          </Link>

          <form className="search" onSubmit={submit}>
            <Glyph name="search" className="search-ico" strokeWidth={1.8} />
            <input
              className="search-in"
              type="search"
              placeholder="در بازارگاه جست‌وجو کنید…"
              aria-label="جست‌وجوی محصول"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button className="search-btn" type="submit">جست‌وجو</button>
          </form>

          <Link className="cart-link" to="/cart" aria-label="سبد خرید">
            <Glyph name="cart" strokeWidth={1.7} />
            {count > 0 && <span className="cart-num num">{faNum(count)}</span>}
            <span className="cart-label">سبد خرید</span>
          </Link>
        </div>

        <nav className="sh-cats" aria-label="دسته‌بندی‌ها">
          <Link className={`cat-pill ${isHome ? "on" : ""}`} to="/">همه</Link>
          {data.categories.map((c) => (
            <Link
              key={c.id}
              className={`cat-pill ${onProducts && cat === c.id ? "on" : ""}`}
              to={`/products?cat=${c.id}`}
            >
              <Glyph name={c.icon} strokeWidth={1.7} />
              <span>{c.name}</span>
            </Link>
          ))}
        </nav>
      </header>

      <main className="sh-main">
        <Outlet />
      </main>

      <footer className="sh-foot">
        <div className="foot-trust">
          {data.footer.trust.map((t) => (
            <span className="trust-item" key={t}>
              <Glyph name="check" strokeWidth={2} />
              {t}
            </span>
          ))}
        </div>
        <div className="foot-grid">
          <div className="foot-about">
            <div className="foot-brand">
              <span className="brand-mark">◈</span>
              {data.store.name}
            </div>
            <p>{data.footer.about}</p>
            <div className="foot-contact">
              <span className="num">{data.store.phone}</span>
              <span className="num">{data.store.email}</span>
            </div>
          </div>
          {data.footer.columns.map((col) => (
            <div className="foot-col" key={col.title}>
              <b>{col.title}</b>
              {col.links.map((l) => (
                <Link to="/products" key={l}>{l}</Link>
              ))}
            </div>
          ))}
        </div>
        <div className="foot-end">
          <span>© ۱۴۰۵ {data.store.name} — همهٔ حقوق محفوظ است.</span>
          <span className="num">{data.store.address}</span>
        </div>
      </footer>
    </div>
  );
}
