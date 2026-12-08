// راهنمای فایل: ریشهٔ اپ — کاتالوگ را می‌خواند و تا آماده نشدنش اسکلت نشان می‌دهد.

import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ShopLayout } from "./components/ShopLayout";
import { ShopHome } from "./pages/ShopHome";
import { ProductList } from "./pages/ProductList";
import { ProductDetail } from "./pages/ProductDetail";
import { Cart } from "./pages/Cart";
import { NotFound } from "./pages/NotFound";
import { ShopCategories } from "./pages/ShopCategories";
import { CategoryLanding } from "./pages/CategoryLanding";
import { SearchResults } from "./pages/SearchResults";
import { Deals } from "./pages/Deals";
import { AdvancedFilters } from "./pages/AdvancedFilters";
import { Checkout } from "./pages/Checkout";
import { Account } from "./pages/Account";
import { Wishlist } from "./pages/Wishlist";
import { CompareProducts } from "./pages/CompareProducts";
import { SellerStore } from "./pages/SellerStore";
import { AdminSite } from "./pages/AdminSite";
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
          <Route path="checkout" element={<Checkout data={data} />} />
          <Route path="categories" element={<ShopCategories data={data} />} />
          <Route path="c/:id" element={<CategoryLanding data={data} />} />
          <Route path="search" element={<SearchResults data={data} />} />
          <Route path="deals" element={<Deals data={data} />} />
          <Route path="filters" element={<AdvancedFilters data={data} />} />
          <Route path="account" element={<Account data={data} />} />
          <Route path="wishlist" element={<Wishlist data={data} />} />
          <Route path="compare" element={<CompareProducts data={data} />} />
          <Route path="seller/:id" element={<SellerStore data={data} />} />
          <Route path="admin" element={<AdminSite data={data} />} />
          <Route path="not-found" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
