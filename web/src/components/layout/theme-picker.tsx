import { Check, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverItem,
  PopoverSeparator,
  PopoverTrigger
} from "@/components/ui/popover";
import { themeLabel, useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/persian";

/**
 * انتخاب‌گر ۹ پالت — معادل ThemePicker.razor در نسخهٔ اصلی:
 *   سرصفحه: «انتخاب تم  ۹ تم رنگی»
 *   هر ردیف: ✓ | لیبل | ۶ سواچ
 *   پانویس: «تم فعلی: جنگلی»
 * ترتیب و شماره‌گذاری از ColorThemes.g.cs می‌آید؛ olive و forest بدون عددند.
 */
export function ThemePicker() {
  const { theme, setTheme, themes } = useTheme();
  const current = themes.find((t) => t.key === theme);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="انتخاب تم رنگی"
          title={`انتخاب تم فرم؛ تم فعلی: ${current?.name ?? ""}`}
        >
          <Palette className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60">
        <div className="flex items-center justify-between px-1.5 pb-1.5">
          <span className="text-xs font-bold text-ink">انتخاب تم</span>
          <span className="text-2xs text-muted">
            {toPersianDigits(themes.length)} تم رنگی
          </span>
        </div>
        <PopoverSeparator className="my-1 h-px bg-line" />
        {themes.map((t) => {
          const selected = theme === t.key;
          return (
            <PopoverItem
              key={t.key}
              onSelect={() => setTheme(t.key)}
              className={cn(
                "flex cursor-pointer select-none items-center gap-2 rounded-lg px-1.5 py-1.5 text-xs outline-none transition-colors",
                "data-[highlighted]:bg-mint data-[highlighted]:text-forest",
                selected && "bg-mint/60"
              )}
              aria-checked={selected}
              role="menuitemradio"
              title={t.name}
            >
              <span className="grid h-4 w-4 shrink-0 place-items-center">
                {selected && <Check className="h-3.5 w-3.5 text-forest" />}
              </span>
              <span className="min-w-0 flex-1 whitespace-normal break-words text-ink-soft">{themeLabel(t)}</span>
              <span
                className="flex shrink-0 overflow-hidden rounded border border-black/10"
                aria-hidden="true"
              >
                {t.colors.map((c, i) => (
                  <span key={`${c}-${i}`} className="h-3.5 w-2.5" style={{ backgroundColor: c }} />
                ))}
              </span>
            </PopoverItem>
          );
        })}
        <div className="px-1.5 pt-1.5 text-2xs text-muted" aria-live="polite">
          تم فعلی: {current?.name}
        </div>
      </PopoverContent>
    </Popover>
  );
}
