import { useNavigate } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/ui/misc";

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="grid min-h-dvh place-items-center bg-paper p-4">
      <PageTitle>صفحه پیدا نشد</PageTitle>
      <div className="zone-card w-full min-w-0 max-w-md p-6 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest">
          <Compass className="h-6 w-6" />
        </span>
        <h1 className="mt-3 text-base font-bold">صفحه پیدا نشد — ۴۰۴</h1>
        <p className="mt-1 text-xs leading-6 text-muted">
          نشانی واردشده وجود ندارد؛ شاید فرمی بسته شده یا مسیر جابه‌جا شده است.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button className="h-auto whitespace-normal" onClick={() => navigate("/")}>بازگشت به داشبورد</Button>
          <Button className="h-auto whitespace-normal" variant="secondary" onClick={() => navigate("/forms/BGT-AGR-01")}>
            پوستهٔ فرم
          </Button>
        </div>
      </div>
    </div>
  );
}
