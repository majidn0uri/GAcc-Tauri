// راهنمای فایل: کارت محصول — آینهٔ Components/Shared/ProductCard.razor.
// ساختار HTML و کلاس‌ها عیناً یکی هستند تا CSS مشترک دقیقاً یک نتیجه بدهد.

import { Link } from "react-router-dom";
import { Glyph } from "./Glyph";
import { cart, useCartVersion } from "../cart";
import { discountPercent, faNum, faOneDecimal, type ShopProduct } from "../data";

export function ProductCard({ product }: { product: ShopProduct }) {
  useCartVersion();
  const qty = cart.qtyOf(product.id);
  const pct = discountPercent(product);

  return (
    <article className="p-card">
      <Link className="p-link" to={`/product/${product.id}`} aria-label={product.name}>
        <div className="p-media" style={{ "--p-tint": product.color } as React.CSSProperties}>
          {product.badge != null && <span className="p-badge">{product.badge}</span>}
          {pct != null && <span className="p-off num">٪{faNum(pct)}</span>}
          <Glyph name={product.glyph} strokeWidth={1.25} className="p-glyph" />
        </div>
        <div className="p-body">
          <h3 className="p-name">{product.name}</h3>
          <div className="p-rate">
            <Glyph name="star" strokeWidth={1.6} className="p-star" />
            <span className="num">{faOneDecimal(product.rating)}</span>
            <span className="p-rev num">({faNum(product.reviews)} نظر)</span>
          </div>
          <div className="p-price">
            {product.oldPrice != null && <s className="num p-old">{faNum(product.oldPrice)}</s>}
            <b className="num p-now">{faNum(product.price)}</b>
            <span className="p-cur">تومان</span>
          </div>
        </div>
      </Link>
      <div className="p-foot">
        {qty > 0 ? (
          <div className="p-step">
            <button type="button" className="p-q" aria-label="کم کردن"
              onClick={() => cart.setQty(product.id, qty - 1)}>
              <Glyph name="minus" strokeWidth={2.4} />
            </button>
            <span className="p-qnum num">{faNum(qty)}</span>
            <button type="button" className="p-q" aria-label="زیاد کردن"
              onClick={() => cart.add(product.id)}>
              <Glyph name="plus" strokeWidth={2.4} />
            </button>
          </div>
        ) : (
          <button type="button" className="p-add" onClick={() => cart.add(product.id)}>
            <Glyph name="plus" strokeWidth={2.2} /> افزودن
          </button>
        )}
      </div>
    </article>
  );
}
