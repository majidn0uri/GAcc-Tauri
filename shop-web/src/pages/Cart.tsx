// راهنمای فایل: سبد خرید — آینهٔ Components/Pages/ShopCart.razor.
// بدون درگاه پرداخت: دکمهٔ پرداخت سبد را خالی می‌کند و پیام نمونه می‌دهد.

import { useState } from "react";
import { Link } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { buildLines, cart, shipping, shippingOf, subtotal, useCartVersion } from "../cart";
import { faNum, type ShopData } from "../data";

export function Cart({ data }: { data: ShopData }) {
  useCartVersion();
  const [done, setDone] = useState(false);

  const lines = buildLines(data.products);
  const sub = subtotal(lines);
  const ship = shippingOf(sub);
  const grand = sub + ship;
  const count = cart.count();

  function checkout() {
    cart.clear();
    setDone(true);
  }

  return (
    <>
      <h1 className="list-title cart-title">سبد خرید</h1>

      {done ? (
        <div className="empty cart-empty cart-done">
          <Glyph name="check" strokeWidth={1.6} className="empty-ico done-ico" />
          <b>سفارش شما ثبت شد</b>
          <p>این یک فروشگاه نمونه است؛ پرداخت واقعی انجام نشده. سبد خرید خالی شد.</p>
          <Link className="btn-primary" to="/products">ادامهٔ خرید</Link>
        </div>
      ) : count === 0 ? (
        <div className="empty cart-empty">
          <Glyph name="cart" strokeWidth={1.2} className="empty-ico" />
          <b>سبد خرید خالی است</b>
          <p>از میان کالاها چیزی انتخاب کنید تا اینجا نشان داده شود.</p>
          <Link className="btn-primary" to="/products">شروع خرید</Link>
        </div>
      ) : (
        <div className="cart-wrap">
          <div className="cart-list">
            <div className="cart-head num">
              <span>{faNum(count)} قلم</span>
              <button type="button" className="cart-clear" onClick={() => cart.clear()}>
                خالی کردن سبد
              </button>
            </div>

            {lines.map((line) => (
              <div className="cart-row" key={line.productId}>
                <Link
                  className="c-media"
                  to={`/product/${line.productId}`}
                  style={{ "--p-tint": line.color } as React.CSSProperties}
                >
                  <Glyph name={line.glyph} strokeWidth={1.3} />
                </Link>
                <div className="c-info">
                  <Link className="c-name" to={`/product/${line.productId}`}>{line.name}</Link>
                  <span className="c-unit num">{faNum(line.unitPrice)} تومان</span>
                </div>
                <div className="c-step">
                  <button type="button" className="p-q" aria-label="کم کردن"
                    onClick={() => cart.setQty(line.productId, line.qty - 1)}>
                    <Glyph name="minus" strokeWidth={2.4} />
                  </button>
                  <span className="c-qty num">{faNum(line.qty)}</span>
                  <button type="button" className="p-q" aria-label="زیاد کردن"
                    onClick={() => cart.add(line.productId)}>
                    <Glyph name="plus" strokeWidth={2.4} />
                  </button>
                </div>
                <b className="c-total num">{faNum(line.total)}</b>
                <button type="button" className="c-del" aria-label={`حذف ${line.name}`}
                  onClick={() => cart.remove(line.productId)}>
                  <Glyph name="close" strokeWidth={2.2} />
                </button>
              </div>
            ))}
          </div>

          <aside className="cart-sum">
            <b className="sum-title">جمع سفارش</b>
            <dl className="sum-rows">
              <div><dt>جمع کالاها</dt><dd className="num">{faNum(sub)}</dd></div>
              <div>
                <dt>هزینهٔ ارسال</dt>
                <dd className="num">{ship === 0 ? "رایگان" : faNum(ship)}</dd>
              </div>
              <div className="sum-total"><dt>مبلغ قابل پرداخت</dt><dd className="num">{faNum(grand)}</dd></div>
            </dl>
            {ship > 0 ? (
              <p className="sum-note">
                <Glyph name="truck" strokeWidth={1.9} />
                {faNum(shipping.freeAt - sub)} تومان دیگر تا ارسال رایگان
              </p>
            ) : (
              <p className="sum-note ok">
                <Glyph name="check" strokeWidth={2.2} />
                ارسال این سفارش رایگان است
              </p>
            )}
            <button type="button" className="btn-primary sum-go" onClick={checkout}>
              پرداخت و ثبت سفارش
            </button>
            <Link className="sum-back" to="/products">ادامهٔ خرید</Link>
          </aside>
        </div>
      )}
    </>
  );
}
