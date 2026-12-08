// راهنمای فایل: کارت محصول — آینهٔ Components/Shared/ProductCard.razor.
// ساختار HTML و کلاس‌ها عیناً یکی هستند تا CSS مشترک دقیقاً یک نتیجه بدهد.

import { Link } from "react-router-dom";
import { Glyph } from "./Glyph";
import { cart, useCartVersion } from "../cart";
import { compareList, wishlist, useList } from "../lists";
import { discountPercent, faNum, faOneDecimal, type ShopProduct } from "../data";

export function ProductCard({ product }: { product: ShopProduct }) {
  useCartVersion();
  useList(wishlist);
  useList(compareList);

  const qty = cart.qtyOf(product.id);
  const pct = discountPercent(product);
  const wished = wishlist.has(product.id);
  const compared = compareList.has(product.id);

  return (
    <article className="p-card">
      <Link className="p-link" to={`/product/${product.id}`} aria-label={product.name}>
        <div className="p-media" style={{ "--p-tint": product.color } as React.CSSProperties}>
          {product.badge != null && <span className="p-badge">{product.badge}</span>}
          <Glyph name={product.glyph} strokeWidth={1.25} className="p-glyph" />
          {product.stock === 0 && <span className="p-out">ناموجود</span>}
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
            {pct != null && <span className="p-off-inline num">٪{faNum(pct)}</span>}
          </div>
        </div>
      </Link>
      <div className="p-foot">
        {product.stock === 0 ? (
          <button type="button" className="p-cart" disabled aria-label="ناموجود">
            <Glyph name="cart" strokeWidth={1.8} />
          </button>
        ) : qty > 0 ? (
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
          <button type="button" className="p-cart" aria-label="افزودن به سبد خرید"
            title="افزودن به سبد خرید" onClick={() => cart.add(product.id)}>
            <Glyph name="cart" strokeWidth={1.8} />
          </button>
        )}
        <button
          type="button"
          className={`p-tool ${wished ? "on" : ""}`}
          aria-label="افزودن به علاقه‌مندی‌ها"
          title={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          onClick={() => wishlist.toggle(product.id)}
        >
          <Glyph name={wished ? "heart-fill" : "heart"} strokeWidth={1.7} />
        </button>
        <button
          type="button"
          className={`p-tool ${compared ? "on" : ""}`}
          aria-label="افزودن به مقایسه"
          title={compared ? "حذف از مقایسه" : "افزودن به مقایسه"}
          onClick={() => compareList.toggle(product.id)}
        >
          <Glyph name="compare" strokeWidth={1.7} />
        </button>
      </div>
    </article>
  );
}
