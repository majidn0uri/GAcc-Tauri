// راهنمای فایل: جزئیات محصول — آینهٔ Components/Pages/ProductDetail.razor.

import { Link, useParams } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { cart, useCartVersion } from "../cart";
import { compareList, wishlist, useList } from "../lists";
import { brandName, sellerName, stockLabel } from "../query";
import { discountPercent, faNum, faOneDecimal, type ShopData } from "../data";

export function ProductDetail({ data }: { data: ShopData }) {
  useCartVersion();
  useList(wishlist);
  useList(compareList);
  const { id } = useParams();
  const product = data.products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="empty">
        <b>این کالا پیدا نشد</b>
        <p>ممکن است حذف شده باشد یا نشانی اشتباه باشد.</p>
        <Link className="btn-ghost" to="/products">بازگشت به فهرست</Link>
      </div>
    );
  }

  const categoryName = data.categories.find((c) => c.id === product.category)?.name ?? "";
  const related = data.products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  const pct = discountPercent(product);
  const qty = cart.qtyOf(product.id);
  const rating = Math.round(product.rating);

  return (
    <>
      <nav className="crumbs" aria-label="مسیر">
        <Link to="/">خانه</Link>
        <Glyph name="chevron" strokeWidth={2.2} />
        <Link to={`/products?cat=${product.category}`}>{categoryName}</Link>
        <Glyph name="chevron" strokeWidth={2.2} />
        <span>{product.name}</span>
      </nav>

      <div className="detail">
        <div className="d-media" style={{ "--p-tint": product.color } as React.CSSProperties}>
          {product.badge != null && <span className="p-badge">{product.badge}</span>}
          <Glyph name={product.glyph} strokeWidth={0.9} className="d-glyph" />
        </div>

        <div className="d-info">
          <div className="d-brand-row">
            {brandName(data, product.brand) && (
              <Link className="d-brand" to={`/products?brand=${product.brand}`}>
                {brandName(data, product.brand)}
              </Link>
            )}
            <Link className="d-seller" to={`/seller/${product.seller}`}>
              <Glyph name="shield" strokeWidth={2} /> فروشنده: {sellerName(data, product.seller)}
            </Link>
            <span className={`d-stock ${stockLabel(product.stock).cls}`}>
              <Glyph name="check" strokeWidth={2.4} />{stockLabel(product.stock).text}
            </span>
          </div>
          <h1 className="d-title">{product.name}</h1>
          <div className="d-rate">
            <span className="d-stars" aria-label={`${faOneDecimal(product.rating)} از ۵`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Glyph
                  key={i}
                  name="star"
                  strokeWidth={1.4}
                  className={i <= rating ? "star-on" : "star-off"}
                />
              ))}
            </span>
            <span className="num">{faOneDecimal(product.rating)}</span>
            <span className="p-rev num">{faNum(product.reviews)} نظر</span>
          </div>
          <p className="d-desc">{product.desc}</p>

          <div className="d-tags">
            <span className="d-tag"><Glyph name="check" strokeWidth={2.2} />ضمانت اصالت</span>
            <span className="d-tag"><Glyph name="truck" strokeWidth={1.9} />ارسال ۲۴ ساعته</span>
            <span className="d-tag"><Glyph name="check" strokeWidth={2.2} />بازگشت ۷ روزه</span>
          </div>

          <div className="d-buy">
            <div className="d-price">
              {product.oldPrice != null && <s className="num p-old">{faNum(product.oldPrice)}</s>}
              <b className="num d-now">{faNum(product.price)}</b>
              <span className="p-cur">تومان</span>
              {pct != null && <span className="p-off-inline num">٪{faNum(pct)} تخفیف</span>}
            </div>

            <div className="d-actions">
            {qty > 0 ? (
              <>
                <div className="d-step">
                  <button type="button" className="d-q" aria-label="کم کردن"
                    onClick={() => cart.setQty(product.id, qty - 1)}>
                    <Glyph name="minus" strokeWidth={2.4} />
                  </button>
                  <span className="d-qnum num">{faNum(qty)} در سبد</span>
                  <button type="button" className="d-q" aria-label="زیاد کردن"
                    onClick={() => cart.add(product.id)}>
                    <Glyph name="plus" strokeWidth={2.4} />
                  </button>
                </div>
                <Link className="btn-primary d-go" to="/cart">رفتن به سبد خرید</Link>
              </>
            ) : (
              <button type="button" className="btn-primary d-add" onClick={() => cart.add(product.id)}>
                <Glyph name="cart" strokeWidth={1.8} /> افزودن به سبد
              </button>
            )}

              <button type="button" className={`icon-btn ${wishlist.has(product.id) ? "on" : ""}`}
                onClick={() => wishlist.toggle(product.id)}>
                <Glyph name={wishlist.has(product.id) ? "heart-fill" : "heart"} strokeWidth={1.7} />
                <span>{wishlist.has(product.id) ? "در علاقه‌مندی‌ها" : "علاقه‌مندی"}</span>
              </button>
              <button type="button" className={`icon-btn ${compareList.has(product.id) ? "on" : ""}`}
                onClick={() => compareList.toggle(product.id)}>
                <Glyph name="compare" strokeWidth={1.7} />
                <span>{compareList.has(product.id) ? "در مقایسه" : "مقایسه"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="sec">
          <div className="sec-head">
            <h2>محصولات مرتبط</h2>
            <Link className="sec-more" to={`/products?cat=${product.category}`}>
              همهٔ {categoryName} <Glyph name="chevron" strokeWidth={2} />
            </Link>
          </div>
          <div className="p-grid">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </>
  );
}
