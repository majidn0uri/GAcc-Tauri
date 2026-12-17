// راهنمای فایل: مقایسهٔ محصولات — آینهٔ Components/Pages/CompareProducts.razor.
// ستون‌ها به ترتیب کاتالوگ، نه ترتیب کلیک — تا نتیجهٔ دو نسخه یکی باشد.

import { Link } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { cart } from "../cart";
import { compareList, useList } from "../lists";
import { faNum, faOneDecimal, type ShopData } from "../data";
import { brandName, categoryName, sellerName, stockLabel } from "../query";

export function CompareProducts({ data }: { data: ShopData }) {
  useList(compareList);
  const items = compareList.products(data.products);
  const bestRating = items.length ? Math.max(...items.map((p) => p.rating)) : 0;

  return (
    <>
      <div className="list-head">
        <div>
          <h1 className="list-title">مقایسهٔ محصولات</h1>
          <p className="list-sub num">
            {items.length > 0 ? `${faNum(items.length)} از حداکثر ۴ کالا` : "چیزی برای مقایسه انتخاب نشده"}
          </p>
        </div>
        {items.length > 0 && (
          <div className="list-tools">
            <button type="button" className="icon-btn" onClick={() => compareList.clear()}>
              <Glyph name="close" strokeWidth={2} /> پاک کردن جدول
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="empty-mini">
          <Glyph name="compare" strokeWidth={1.2} className="empty-ico" />
          <b>جدول مقایسه خالی است</b>
          <p>روی آیکن مقایسهٔ هر کارت بزنید؛ تا ۴ کالا کنار هم می‌شوند.</p>
          <Link className="btn-primary" to="/products">دیدن کالاها</Link>
        </div>
      ) : (
        <div className="cmp-wrap" tabIndex={0} role="region" aria-label="جدول مقایسه؛ برای دیدن ستون‌ها افقی حرکت کنید">
          <table className="cmp">
            <thead>
              <tr>
                <th>ویژگی</th>
                {items.map((p) => (
                  <th key={p.id}>
                    <div className="cmp-col-head">
                      <span className="cmp-media" style={{ "--p-tint": p.color } as React.CSSProperties}>
                        <Glyph name={p.glyph} strokeWidth={1.3} />
                      </span>
                      <Link className="cmp-name" to={`/product/${p.id}`}>{p.name}</Link>
                      <span className="num cmp-price">
                        {faNum(p.price)}{" "}
                        <i style={{ fontStyle: "normal", fontSize: 10, color: "var(--muted)" }}>تومان</i>
                      </span>
                      <button type="button" className="cmp-remove" onClick={() => compareList.remove(p.id)}>
                        حذف از مقایسه
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>قیمت</th>
                {items.map((p) => (
                  <td className="num" key={p.id}>
                    {faNum(p.price)}
                    {p.oldPrice != null && (
                      <s style={{ color: "var(--sage)", fontSize: 11, marginInlineStart: 5 }}>
                        {faNum(p.oldPrice)}
                      </s>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th>تخفیف</th>
                {items.map((p) => (
                  <td className="num" key={p.id}>
                    {p.oldPrice && p.oldPrice > p.price
                      ? `٪${faNum(Math.round(((p.oldPrice - p.price) * 100) / p.oldPrice))}`
                      : "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <th>امتیاز</th>
                {items.map((p) => (
                  <td key={p.id} className={p.rating === bestRating ? "cmp-best" : ""}>
                    <span className="num">{faOneDecimal(p.rating)}</span>
                    <span className="num" style={{ color: "var(--sage)", fontSize: 11 }}>
                      {" "}({faNum(p.reviews)})
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <th>موجودی</th>
                {items.map((p) => {
                  const s = stockLabel(p.stock);
                  return <td key={p.id}><span className={`d-stock ${s.cls}`}>{s.text}</span></td>;
                })}
              </tr>
              <tr>
                <th>برند</th>
                {items.map((p) => <td key={p.id}>{brandName(data, p.brand)}</td>)}
              </tr>
              <tr>
                <th>فروشنده</th>
                {items.map((p) => (
                  <td key={p.id}>
                    <Link to={`/seller/${p.seller}`} style={{ color: "var(--forest)" }}>
                      {sellerName(data, p.seller)}
                    </Link>
                  </td>
                ))}
              </tr>
              <tr>
                <th>دسته</th>
                {items.map((p) => <td key={p.id}>{categoryName(data, p.category)}</td>)}
              </tr>
              <tr>
                <th>توضیح</th>
                {items.map((p) => <td key={p.id} style={{ color: "var(--muted)" }}>{p.desc}</td>)}
              </tr>
              <tr>
                <th>خرید</th>
                {items.map((p) => (
                  <td key={p.id}>
                    {p.stock > 0 ? (
                      <button type="button" className="p-add"
                        style={{ width: "auto", padding: "6px 14px" }}
                        onClick={() => cart.add(p.id)}>
                        <Glyph name="plus" strokeWidth={2.2} /> افزودن به سبد
                      </button>
                    ) : (
                      <span style={{ color: "var(--danger)", fontSize: 12 }}>ناموجود</span>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
