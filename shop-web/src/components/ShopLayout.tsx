// راهنمای فایل: پوستهٔ مشترک فروشگاه — آینهٔ Components/Layout/ShopLayout.razor.
// هدر با لوگو، جست‌وجو، علاقه‌مندی، مقایسه، حساب و سبد؛ نوار منوی اصلی؛ فوتر.

import { FormEvent, useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Glyph } from "./Glyph";
import { cart, useCartVersion } from "../cart";
import { compareList, wishlist, useList } from "../lists";
import { faNum, type ShopData } from "../data";

export function ShopLayout({ data }: { data: ShopData }) {
  useEffect(() => { (window as unknown as {shopAccess: {init: () => void}}).shopAccess.init(); }, []);
  useCartVersion();
  useList(wishlist);
  useList(compareList);

  const [q, setQ] = useState("");
  const nav = useNavigate();
  const loc = useLocation();

  const cartCount = cart.count();
  const wishCount = wishlist.count();
  const cmpCount = compareList.count();

  const isHome = loc.pathname === "/";
  const on = (prefix: string) => loc.pathname.startsWith(prefix);

  const catId = loc.pathname.startsWith("/c/")
    ? loc.pathname.slice(3)
    : new URLSearchParams(loc.search).get("cat");

  function submit(e: FormEvent) {
    e.preventDefault();
    const t = q.trim();
    nav(t ? `/search?q=${encodeURIComponent(t)}` : "/search");
  }

  return (
    <div className="shop">
      <a className="skip-link" href="#shop-main">پرش به محتوا</a>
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

          <div className="head-tools">
            <Link className={`tool ${on("/wishlist") ? "on" : ""}`} to="/wishlist" title="علاقه‌مندی‌ها" aria-label="علاقه‌مندی‌ها">
              <Glyph name="heart" strokeWidth={1.7} />
              {wishCount > 0 && <span className="tool-num num">{faNum(wishCount)}</span>}
              <span className="tool-label">علاقه‌مندی</span>
            </Link>
            <Link className={`tool ${on("/compare") ? "on" : ""}`} to="/compare" title="مقایسهٔ محصولات" aria-label="مقایسهٔ محصولات">
              <Glyph name="compare" strokeWidth={1.7} />
              {cmpCount > 0 && <span className="tool-num num">{faNum(cmpCount)}</span>}
              <span className="tool-label">مقایسه</span>
            </Link>
            <Link className={`tool ${on("/account") ? "on" : ""}`} to="/account" title="پنل کاربری" aria-label="پنل کاربری">
              <Glyph name="user" strokeWidth={1.7} />
              <span className="tool-label">حساب من</span>
            </Link>
            <Link className="cart-link" to="/cart" aria-label="سبد خرید">
              <Glyph name="cart" strokeWidth={1.7} />
              {cartCount > 0 && <span className="cart-num num">{faNum(cartCount)}</span>}
              <span className="cart-label">سبد خرید</span>
            </Link>
          </div>
        </div>

        <nav className="sh-cats" aria-label="منوی اصلی">
          <Link className={`cat-pill ${isHome ? "on" : ""}`} to="/">
            <Glyph name="grid" strokeWidth={1.7} /><span>خانه</span>
          </Link>
          <Link className={`cat-pill ${on("/categories") ? "on" : ""}`} to="/categories">
            <Glyph name="tag" strokeWidth={1.7} /><span>دسته‌بندی‌ها</span>
          </Link>
          <Link className={`cat-pill ${loc.pathname === "/deals" ? "on" : ""}`} to="/deals">
            <Glyph name="sparkle" strokeWidth={1.7} /><span>پیشنهادها</span>
          </Link>
          {data.categories.map((c) => (
            <Link key={c.id} className={`cat-pill ${catId === c.id ? "on" : ""}`} to={`/c/${c.id}`}>
              <Glyph name={c.icon} strokeWidth={1.7} />
              <span>{c.name}</span>
            </Link>
          ))}
        </nav>
      </header>

      <main className="sh-main" id="shop-main" tabIndex={-1}>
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
          <button className="color-toggle" type="button" onClick={() => (window as unknown as {shopAccess: {toggleColor: () => void}}).shopAccess.toggleColor()}>تغییر حالت روشن/تاریک</button>
          <Link className="foot-staff" to="/admin" aria-label="ورود همکاران — پنل مدیریت سایت">
            <Glyph name="user" strokeWidth={1.8} />ورود همکاران
          </Link>
        </div>
      </footer>
    </div>
  );
}
