// راهنمای فایل: همهٔ دسته‌بندی‌ها — آینهٔ Components/Pages/ShopCategories.razor.

import { Link } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { faNum, type ShopData } from "../data";
import { brandName } from "../query";

function tone(id: string): string {
  switch (id) {
    case "digital": return "var(--forest)";
    case "home": return "var(--moss)";
    case "clothing": return "var(--ink-soft)";
    case "beauty": return "var(--peach)";
    case "sport": return "var(--sage)";
    default: return "var(--lime)";
  }
}

export function ShopCategories({ data }: { data: ShopData }) {
  return (
    <>
      <div className="list-head">
        <div>
          <h1 className="list-title">دسته‌بندی‌ها</h1>
          <p className="list-sub num">
            {faNum(data.categories.length)} دسته · {faNum(data.products.length)} کالا
          </p>
        </div>
      </div>

      <div className="cat-tiles">
        {data.categories.map((c) => {
          const items = data.products.filter((p) => p.category === c.id);
          const brands = [...new Set(items.map((p) => p.brand))]
            .map((id) => brandName(data, id))
            .filter((n) => n)
            .slice(0, 3);
          const minPrice = items.length ? Math.min(...items.map((p) => p.price)) : 0;
          return (
            <Link key={c.id} className="cat-tile" to={`/c/${c.id}`}
              style={{ "--c-tone": tone(c.id) } as React.CSSProperties}>
              <span className="cat-tile-ico"><Glyph name={c.icon} strokeWidth={1.5} /></span>
              <span>
                <b>{c.name}</b>
                <span className="num">{faNum(items.length)} کالا · از {faNum(minPrice)} تومان</span>
                <span className="cat-tile-sub">
                  {brands.map((b) => <i key={b}>{b}</i>)}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
