import { Check, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverItem,
  PopoverSeparator,
  PopoverTrigger
} from "@/components/ui/popover";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/persian";

/** انتخاب‌گر ۹ پالت — جایگزین ThemePicker نسخهٔ Blazor با Radix DropdownMenu. */
export function ThemePicker() {
  const { theme, setTheme, themes } = useTheme();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="انتخاب تم رنگی" title="انتخاب تم">
          <Palette className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60">
        <div className="flex items-center justify-between px-1.5 pb-1.5">
          <span className="text-xs font-bold text-ink">انتخاب تم</span>
          <span className="text-2xs text-muted">{toPersianDigits(themes.length)} پالت</span>
        </div>
        <PopoverSeparator className="my-1 h-px bg-line" />
        {themes.map((t, i) => (
          <PopoverItem
            key={t.key}
            onSelect={() => setTheme(t.key)}
            className={cn(
              "flex cursor-pointer select-none items-center gap-2 rounded-lg px-1.5 py-1.5 text-xs outline-none transition-colors",
              "data-[highlighted]:bg-mint data-[highlighted]:text-forest",
              theme === t.key && "bg-mint/60"
            )}
            aria-checked={theme === t.key}
            role="menuitemradio"
          >
            <span className="grid h-4 w-4 place-items-center">
              {theme === t.key && <Check className="h-3.5 w-3.5 text-forest" />}
            </span>
            <span className="flex-1 text-ink-soft">
              {toPersianDigits(i + 1)} · {t.name}
            </span>
            <span className="flex overflow-hidden rounded border border-black/10" aria-hidden="true">
              {t.colors.map((c) => (
                <span key={c} className="h-3.5 w-2.5" style={{ backgroundColor: c }} />
              ))}
            </span>
          </PopoverItem>
        ))}
      </PopoverContent>
    </Popover>
  );
}
