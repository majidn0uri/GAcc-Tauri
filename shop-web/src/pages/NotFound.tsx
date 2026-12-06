// راهنمای فایل: صفحهٔ ۴۰۴ — آینهٔ Components/Pages/NotFound.razor.

import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <div className="empty nf">
      <b className="nf-code num">۴۰۴</b>
      <b>این صفحه وجود ندارد</b>
      <p>ممکن است نشانی را اشتباه وارد کرده باشید یا صفحه جابه‌جا شده باشد.</p>
      <Link className="btn-primary" to="/">بازگشت به صفحهٔ اصلی</Link>
    </div>
  );
}
