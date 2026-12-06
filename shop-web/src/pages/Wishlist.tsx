// راهنمای فایل: علاقه‌مندی‌ها — آینهٔ Components/Pages/Wishlist.razor.

import { Link } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { cart } from "../cart";
import { wishlist, useList } from "../lists";
import { faNum, type ShopData } from "../data";

export function Wishlist({ data }: { data: ShopData }) {
  useList(wishlist);
  const items = wishlist.products(data.products);

  function addAll() {
    items.filter((p) => p.stock > 0).forEach((p) => cart.add(p.id));
  }

  return (
    <>
      <div className="list-head">
        <div>
          <h1 className="list-title">علاقه‌مندی‌ها</h1>
          <p className="list-sub num">
            {items.length > 0 ? `${faNum(items.length)} کالا ذخیره شده` : "هنوز چیزی ذخیره نکرده‌اید"}
          </p>
        </div>
        {items.length > 0 && (
          <div className="list-tools">
            <button type="button" className="icon-btn" onClick={addAll}>
              <Glyph name="cart" strokeWidth={1.8} /> همه به سبد
            </button>
            <button type="button" className="icon-btn" onClick={() => wishlist.clear()}>
              <Glyph name="close" strokeWidth={2} /> پاک کردن
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="empty-mini">
          <Glyph name="heart" strokeWidth={1.2} className="empty-ico" />
          <b>فهرست علاقه‌مندی‌ها خالی است</b>
          <p>روی قلبِ هر کارت بزنید تا اینجا بماند — حتی بعد از بستن مرورگر.</p>
          <Link className="btn-primary" to="/products">دیدن کالاها</Link>
        </div>
      ) : (
        <div className="p-grid">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </>
  );
}
