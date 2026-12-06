// راهنمای فایل: ریشهٔ اپ — کاتالوگ را می‌خواند و تا آماده نشدنش اسکلت نشان می‌دهد.

import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ShopLayout } from "./components/ShopLayout";
import { ShopHome } from "./pages/ShopHome";
import { ProductList } from "./pages/ProductList";
import { ProductDetail } from "./pages/ProductDetail";
import { Cart } from "./pages/Cart";
import { NotFound } from "./pages/NotFound";
import { useShopData } from "./data";

export function App() {
  const data = useShopData();

  if (!data) {
    return (
      <div className="shop">
        <main className="sh-main">
          <div className="empty"><b>در حال بارگذاری…</b></div>
        </main>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ShopLayout data={data} />}>
          <Route index element={<ShopHome data={data} />} />
          <Route path="products" element={<ProductList data={data} />} />
          <Route path="product/:id" element={<ProductDetail data={data} />} />
          <Route path="cart" element={<Cart data={data} />} />
          <Route path="not-found" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
