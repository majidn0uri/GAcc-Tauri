// راهنمای فایل: فهرست محصولات — آینهٔ Components/Pages/ShopList.razor.
// فیلترها در نشانی (?cat=، ?q=، ?sort=) می‌مانند تا لینک قابل اشتراک باشد.

import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { ProductCard } from "../components/ProductCard";
import { faNum, type ShopData, type ShopProduct } from "../data";

export function ProductList({ data }: { data: ShopData }) {
  const [params] = useSearchParams();
  const nav = useNavigate();

  const cat = params.get("cat");
  const q = params.get("q");
  const sort = params.get("sort") ?? "featured";

  let items: ShopProduct[] = data.products;
  if (cat) items = items.filter((p) => p.category === cat);
  if (q) {
    const needle = q.trim();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(needle.toLowerCase()) ||
        p.desc.toLowerCase().includes(needle.toLowerCase()),
    );
  }
  switch (sort) {
    case "cheap": items = [...items].sort((a, b) => a.price - b.price); break;
    case "expensive": items = [...items].sort((a, b) => b.price - a.price); break;
    case "rating": items = [...items].sort((a, b) => b.rating - a.rating); break;
    default:
      items = [...items].sort(
        (a, b) =>
          (b.oldPrice && b.oldPrice > b.price ? Math.round(((b.oldPrice - b.price) * 100) / b.oldPrice) : 0) -
          (a.oldPrice && a.oldPrice > a.price ? Math.round(((a.oldPrice - a.price) * 100) / a.oldPrice) : 0),
      );
  }

  const heading = cat
    ? data.categories.find((c) => c.id === cat)?.name ?? "همهٔ کالاها"
    : q
      ? `نتیجهٔ جست‌وجو برای «${q}»`
      : "همهٔ کالاها";

  function url(nextCat: string | null, nextSort?: string) {
    const parts: string[] = [];
    if (nextCat) parts.push(`cat=${encodeURIComponent(nextCat)}`);
    if (q) parts.push(`q=${encodeURIComponent(q)}`);
    const s = nextSort ?? sort;
    if (s !== "featured") parts.push(`sort=${s}`);
    return parts.length ? `/products?${parts.join("&")}` : "/products";
  }

  const countOf = (id: string) => data.products.filter((p) => p.category === id).length;

  return (
    <>
      <div className="list-head">
        <div>
          <h1 className="list-title">{heading}</h1>
          <p className="list-sub num">{faNum(items.length)} کالا</p>
        </div>
        <div className="list-tools">
          <label className="sort">
            <span>مرتب‌سازی</span>
            <select
              className="sort-sel"
              value={sort}
              onChange={(e) => nav(url(cat, e.target.value))}
            >
              {data.sortOptions.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="list-body">
        <aside className="filters" aria-label="فیلترها">
          <b className="f-title">دسته‌بندی</b>
          <Link className={`f-item ${!cat ? "on" : ""}`} to={url(null)}>
            همه <span className="num f-cnt">{faNum(data.products.length)}</span>
          </Link>
          {data.categories.map((c) => (
            <Link key={c.id} className={`f-item ${cat === c.id ? "on" : ""}`} to={url(c.id)}>
              <Glyph name={c.icon} strokeWidth={1.7} />
              <span>{c.name}</span>
              <span className="num f-cnt">{faNum(countOf(c.id))}</span>
            </Link>
          ))}
          {q && (
            <div className="f-active">
              جست‌وجو: <b>«{q}»</b>
              <Link className="f-clear" to={url(cat)} aria-label="برداشتن جست‌وجو">
                <Glyph name="close" strokeWidth={2.2} />
              </Link>
            </div>
          )}
        </aside>

        <div className="list-main">
          {items.length === 0 ? (
            <div className="empty">
              <Glyph name="search" strokeWidth={1.3} className="empty-ico" />
              <b>چیزی پیدا نشد</b>
              <p>عبارت دیگری را امتحان کنید یا فیلتر دسته را بردارید.</p>
              <Link className="btn-ghost" to="/products">نمایش همهٔ کالاها</Link>
            </div>
          ) : (
            <div className="p-grid">
              {items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
