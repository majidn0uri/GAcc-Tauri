// راهنمای فایل: تکمیل سفارش — آینهٔ Components/Pages/Checkout.razor.

import { useState } from "react";
import { Link } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { buildLines, cart, subtotal, useCartVersion } from "../cart";
import { faNum, type ShopData } from "../data";

export function Checkout({ data }: { data: ShopData }) {
  useCartVersion();

  const lines = buildLines(data.products);
  const sub = subtotal(lines);

  const [step, setStep] = useState(0);
  const [placed, setPlaced] = useState(false);
  const [orderNo, setOrderNo] = useState("");
  const [paidTotal, setPaidTotal] = useState(0);
  const [addrId, setAddrId] = useState(data.account.addresses[0]?.id ?? "");
  const [shipId, setShipId] = useState(data.checkout.shippingMethods[0]?.id ?? "");
  const [pay, setPay] = useState(data.checkout.paymentMethods[0]?.id ?? "");

  const shippingFee = (m: { fee: number; freeOver: number | null }) =>
    m.freeOver != null && sub >= m.freeOver ? 0 : m.fee;

  const selShip = data.checkout.shippingMethods.find((m) => m.id === shipId);
  const shipFee = selShip ? shippingFee(selShip) : 0;
  const grand = sub + shipFee;
  const selAddr = data.account.addresses.find((a) => a.id === addrId);
  const payLabel = data.checkout.paymentMethods.find((m) => m.id === pay)?.label ?? "—";

  function place() {
    setPaidTotal(grand);
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    setOrderNo(`BZ-${pad(now.getFullYear() % 100)}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`);
    cart.clear();
    setPlaced(true);
  }

  if (placed) {
    return (
      <div className="empty cart-empty cart-done" style={{ marginTop: 24 }}>
        <Glyph name="check" strokeWidth={1.6} className="empty-ico done-ico" />
        <b>سفارش شما ثبت شد</b>
        <p className="num">
          شمارهٔ سفارش: <b>{orderNo}</b><br />
          مبلغ: <b>{faNum(paidTotal)} تومان</b> — {payLabel}<br />
          این یک فروشگاه نمونه است؛ پرداخت واقعی انجام نشد.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
          <Link className="btn-primary" to="/account">پیگیری در پنل کاربری</Link>
          <Link className="btn-ghost" to="/products">ادامهٔ خرید</Link>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="empty cart-empty">
        <Glyph name="cart" strokeWidth={1.2} className="empty-ico" />
        <b>سبد خرید خالی است</b>
        <p>برای تکمیل سفارش اول چیزی انتخاب کنید.</p>
        <Link className="btn-primary" to="/products">شروع خرید</Link>
      </div>
    );
  }

  return (
    <>
      <div className="co-head">
        <h1>تکمیل سفارش</h1>
        <div className="steps">
          <span className={`step ${step > 0 ? "done" : "on"}`}><i>۱</i>نشانی</span>
          <span className="step-sep"></span>
          <span className={`step ${step === 1 ? "on" : step > 1 ? "done" : ""}`}><i>۲</i>ارسال و پرداخت</span>
          <span className="step-sep"></span>
          <span className={`step ${step === 2 ? "on" : ""}`}><i>۳</i>بازبینی</span>
        </div>
      </div>

      <div className="co-grid">
        <div>
          {step === 0 && (
            <div className="co-card">
              <b>نشانی تحویل</b>
              <div className="addr-grid">
                {data.account.addresses.map((a) => (
                  <button key={a.id} type="button" className={`addr ${addrId === a.id ? "on" : ""}`}
                    onClick={() => setAddrId(a.id)}>
                    <b><Glyph name="pin" strokeWidth={1.8} /> {a.title}</b>
                    <span>{a.text}</span>
                    <span className="num zip">کد پستی {a.zip} · {a.phone}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <>
              <div className="co-card">
                <b>روش ارسال</b>
                <div className="opt-list">
                  {data.checkout.shippingMethods.map((m) => {
                    const fee = shippingFee(m);
                    return (
                      <button key={m.id} type="button" className={`opt ${shipId === m.id ? "on" : ""}`}
                        onClick={() => setShipId(m.id)}>
                        <span className="radio"></span>
                        <span className="opt-txt"><b>{m.label}</b><span>{m.note}</span></span>
                        <span className={`opt-fee ${fee === 0 ? "free" : ""}`}>
                          {fee === 0 ? "رایگان" : faNum(fee)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="co-card">
                <b>روش پرداخت</b>
                <div className="opt-list">
                  {data.checkout.paymentMethods.map((m) => (
                    <button key={m.id} type="button" className={`opt ${pay === m.id ? "on" : ""}`}
                      onClick={() => setPay(m.id)}>
                      <span className="radio"></span>
                      <Glyph name={m.glyph} strokeWidth={1.8} />
                      <span className="opt-txt"><b>{m.label}</b><span>{m.note}</span></span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="co-card">
              <b>بازبینی سفارش</b>
              <div className="co-review">
                <div className="co-line"><span>نشانی</span><b>{selAddr?.title} — {selAddr?.text}</b></div>
                <div className="co-line"><span>روش ارسال</span><b>{selShip?.label}</b></div>
                <div className="co-line"><span>روش پرداخت</span><b>{payLabel}</b></div>
                <div className="co-line"><span>تعداد اقلام</span><b className="num">{faNum(cart.count())}</b></div>
                <div className="co-line total"><span>مبلغ قابل پرداخت</span><b className="num">{faNum(grand)} تومان</b></div>
              </div>
            </div>
          )}

          <div className="co-nav">
            {step > 0 && (
              <button type="button" className="co-back" onClick={() => setStep(step - 1)}>مرحلهٔ قبل</button>
            )}
            {step < 2 ? (
              <button type="button" className="co-next" onClick={() => setStep(step + 1)}>ادامه</button>
            ) : (
              <button type="button" className="co-next" onClick={place}>ثبت نهایی سفارش</button>
            )}
          </div>
          <p className="co-note">بدون درگاه پرداخت واقعی — این یک فروشگاه نمونه است.</p>
        </div>

        <aside className="cart-sum">
          <b className="sum-title">خلاصهٔ سفارش</b>
          <div className="co-review">
            {lines.map((l) => (
              <div className="co-line" key={l.productId}>
                <span className="num">{l.name} × {faNum(l.qty)}</span>
                <b className="num">{faNum(l.total)}</b>
              </div>
            ))}
          </div>
          <dl className="sum-rows">
            <div><dt>جمع کالاها</dt><dd className="num">{faNum(sub)}</dd></div>
            <div><dt>هزینهٔ ارسال</dt><dd className="num">{shipFee === 0 ? "رایگان" : faNum(shipFee)}</dd></div>
            <div className="sum-total"><dt>مبلغ قابل پرداخت</dt><dd className="num">{faNum(grand)}</dd></div>
          </dl>
          <Link className="sum-back" to="/cart">بازگشت به سبد</Link>
        </aside>
      </div>
    </>
  );
}
