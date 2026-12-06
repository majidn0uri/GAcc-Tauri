// راهنمای فایل: پنل کاربری — آینهٔ Components/Pages/Account.razor.
// سفارش‌ها نمونهٔ ثابت‌اند تا در هر دو نسخه دقیقاً یکی باشند.

import { Link, useLocation } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { cart, useCartVersion } from "../cart";
import { wishlist, useList } from "../lists";
import { faNum, type ShopData } from "../data";

const ORDERS = [
  { id: "BZ-1409-0182", date: "۱۴ آذر ۱۴۰۵", status: "در حال ارسال", cls: "ship",   glyph: "truck", items: ["P-1007", "P-1006", "P-1008"], total: 16_480_000, ship: "پست پیشتاز" },
  { id: "BZ-1409-0151", date: "۸ آذر ۱۴۰۵",  status: "تحویل شد",    cls: "ok",     glyph: "check", items: ["P-1013", "P-1014"],                total: 2_230_000,  ship: "پیک سریع" },
  { id: "BZ-1408-9907", date: "۲۹ آبان ۱۴۰۵", status: "تحویل شد",    cls: "ok",     glyph: "check", items: ["P-1019"],                           total: 260_000,    ship: "تحویل حضوری" },
  { id: "BZ-1408-9722", date: "۲۱ آبان ۱۴۰۵", status: "لغو شد",      cls: "cancel", glyph: "close", items: ["P-1002"],                           total: 3_250_000,  ship: "—" },
];

export function Account({ data }: { data: ShopData }) {
  useCartVersion();
  useList(wishlist);

  const loc = useLocation();
  const tabParam = new URLSearchParams(loc.search).get("tab");
  const tab = ["addresses", "wishlist", "profile"].includes(tabParam ?? "") ? tabParam! : "orders";

  const wishItems = wishlist.products(data.products);

  return (
    <>
      <div className="acct-head">
        <span className="avatar">{data.account.initials}</span>
        <div>
          <h1>{data.account.name}</h1>
          <p className="num">{data.account.email} · عضو از {data.account.memberSince}</p>
        </div>
        <span className="spacer"></span>
        <div className="seller-stats">
          <div><b className="num">{faNum(ORDERS.length)}</b><span>سفارش</span></div>
          <div><b className="num">{faNum(wishlist.count())}</b><span>علاقه‌مندی</span></div>
          <div><b className="num">{faNum(cart.count())}</b><span>در سبد</span></div>
        </div>
      </div>

      <div className="acct-grid">
        <nav className="acct-nav" aria-label="بخش‌های حساب">
          <Link className={tab === "orders" ? "on" : ""} to="/account?tab=orders">
            <Glyph name="box" strokeWidth={1.7} /> سفارش‌های من
          </Link>
          <Link className={tab === "addresses" ? "on" : ""} to="/account?tab=addresses">
            <Glyph name="pin" strokeWidth={1.7} /> نشانی‌ها
          </Link>
          <Link className={tab === "wishlist" ? "on" : ""} to="/account?tab=wishlist">
            <Glyph name="heart" strokeWidth={1.7} /> علاقه‌مندی‌ها
          </Link>
          <Link className={tab === "profile" ? "on" : ""} to="/account?tab=profile">
            <Glyph name="user" strokeWidth={1.7} /> اطلاعات حساب
          </Link>
        </nav>

        <div>
          {tab === "orders" && (
            <div className="panel">
              <div className="panel-head">
                <b>سفارش‌های من</b>
                <span className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}>
                  {faNum(ORDERS.length)} سفارش
                </span>
              </div>
              <div className="panel-body">
                {ORDERS.map((o) => (
                  <div className="order" key={o.id}>
                    <div className="order-top">
                      <div>
                        <div className="order-id num">{o.id}</div>
                        <div className="order-date num">{o.date}</div>
                      </div>
                      <span className={`pill ${o.cls}`}>
                        <Glyph name={o.glyph} strokeWidth={2.2} />{o.status}
                      </span>
                    </div>
                    <div className="order-items">
                      {o.items.map((pid) => {
                        const p = data.products.find((x) => x.id === pid);
                        if (!p) return null;
                        return (
                          <Link key={pid} className="order-thumb" to={`/product/${p.id}`}
                            style={{ "--p-tint": p.color } as React.CSSProperties} title={p.name}>
                            <Glyph name={p.glyph} strokeWidth={1.4} />
                          </Link>
                        );
                      })}
                    </div>
                    <div className="order-foot">
                      <span className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}>
                        {faNum(o.items.length)} قلم · {o.ship}
                      </span>
                      <span className="order-total num">{faNum(o.total)} تومان</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "addresses" && (
            <div className="panel">
              <div className="panel-head"><b>نشانی‌های من</b></div>
              <div className="panel-body">
                {data.account.addresses.map((a) => (
                  <div className="addr-card" key={a.id}>
                    <b><Glyph name="pin" strokeWidth={1.8} /> {a.title}</b>
                    <p>{a.text}</p>
                    <div className="meta num">
                      <span>{a.phone}</span>
                      <span>کد پستی {a.zip}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "wishlist" && (
            <div className="panel">
              <div className="panel-head">
                <b>علاقه‌مندی‌ها</b>
                <Link to="/wishlist" style={{ fontSize: 11.5, color: "var(--forest)" }}>نمایش کامل</Link>
              </div>
              <div className="panel-body">
                {wishItems.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted)" }}>
                    هنوز چیزی ذخیره نکرده‌اید. روی قلب هر کارت بزنید.
                  </p>
                ) : (
                  <div className="p-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
                    {wishItems.slice(0, 3).map((p) => <ProductCard key={p.id} product={p} />)}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "profile" && (
            <div className="panel">
              <div className="panel-head"><b>اطلاعات حساب</b></div>
              <div className="panel-body">
                <div className="profile-row"><span>نام</span><b>{data.account.name}</b></div>
                <div className="profile-row"><span>ایمیل</span><b className="num">{data.account.email}</b></div>
                <div className="profile-row"><span>تلفن</span><b className="num">{data.account.phone}</b></div>
                <div className="profile-row"><span>عضویت از</span><b>{data.account.memberSince}</b></div>
                <div className="profile-row">
                  <span>وضعیت</span>
                  <span className="pill ok"><Glyph name="check" strokeWidth={2.4} />فعال</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
