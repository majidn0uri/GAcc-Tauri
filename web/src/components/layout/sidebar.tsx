import { useSidebarState } from "@/stores/sidebar-state";
import { useCompactLayout } from "@/hooks/use-layout-mode";
import { useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  LayoutDashboard,
  Settings,
  Wallet,
  LogOut,
  Layers3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconTip } from "@/components/ui/tooltip";
import { UNITS, getForm, formsOfSection } from "@/data/forms";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/persian";
import { useSession } from "@/stores/session-store";
import { useUI } from "@/stores/ui-store";
import type { FormShellModel } from "@/types/models";

const GROUP_ICONS: Record<string, typeof Wallet> = {
  wallet: Wallet,
  "book-open": BookOpen
};

/**
 * سایدبار ۲۰۴↔۵۴px — همان ساختار پوستهٔ اصلی:
 * انتخاب‌گر واحد در سرِ سایدبار، درخت گروه/فرم، جست‌وجو و پاصفحه.
 */
export function Sidebar({ section, expanded = false }: { section?: string; expanded?: boolean }) {
  const preferredRail = useUI((s) => s.railCollapsed);
  const compactLayout = useCompactLayout();
  const railCollapsed = !expanded && (compactLayout || preferredRail);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);

  const currentUnit = UNITS.find((u) => u.sectionKey === section) ?? UNITS[0];
  const forms = formsOfSection(currentUnit.sectionKey);
  const groups = getForm(forms[0]?.code).groups;

  const [unitMenuOpen, setUnitMenuOpen] = useState(false);
  const unitTrigger = useRef<HTMLButtonElement>(null);
  const savedState = useSidebarState((state) => state.sections[currentUnit.sectionKey]);
  const updateState = useSidebarState((state) => state.update);
  const initialState = { search: "", openGroups: groups.filter((g) => g.expanded).map((g) => g.title) };
  const { search, openGroups } = savedState ?? initialState;
  const setSearch = (value: string) => updateState(currentUnit.sectionKey, initialState, { search: value });
  const setOpenGroups = (value: string[] | ((previous: string[]) => string[])) =>
    updateState(currentUnit.sectionKey, initialState, { openGroups: typeof value === "function" ? value(openGroups) : value });

  const allOpen = groups.every((g) => openGroups.includes(g.title));

  function toggleGroup(title: string) {
    setOpenGroups((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  }

  function toggleAll() {
    setOpenGroups(allOpen ? [] : groups.map((g) => g.title));
  }

  function formOf(code: string): FormShellModel {
    return getForm(code);
  }

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (!search.trim()) return true;
        const form = formOf(item.code);
        return item.title.includes(search.trim()) || form.code.toLowerCase().includes(search.toLowerCase());
      })
    }))
    .filter((g) => g.items.length > 0 || !search.trim());

  return (
    <aside
      className="f-side flex min-h-0 flex-none flex-col overflow-hidden border border-sidebar-line bg-sidebar text-sidebar-ink shadow-rest transition-[width] duration-200 ease-out"
      style={{
        // عیناً `.f-side` نسخهٔ اصلی: کارت گرد شناور ۱۴px از لبه‌ها فاصله دارد
        gridArea: "side",
        width: railCollapsed ? 54 : 204,
        marginBlock: 10,
        marginInline: "10px 0",
        borderRadius: "var(--radius-card, 14px)"
      }}
      aria-label="سایدبار سامانه"
    >
      {/* انتخاب‌گر واحد */}
      <div className="p-1.5">
        {railCollapsed ? (
          <IconTip label={currentUnit.title} side="left">
            <button
              onClick={() => useUI.getState().setRail(false)}
              className="grid h-9 w-full place-items-center rounded-lg bg-sidebar-mint text-sm font-bold text-sidebar-accent hover:bg-sidebar-hover"
              aria-label={`انتخاب واحد — ${currentUnit.title}`}
            >
              {toPersianDigits(UNITS.indexOf(currentUnit) + 1)}
            </button>
          </IconTip>
        ) : (
          <div className="relative" onKeyDownCapture={(event) => {
            if (event.key === "Escape" && unitMenuOpen) {
              event.preventDefault(); event.stopPropagation();
              setUnitMenuOpen(false); unitTrigger.current?.focus();
            }
          }}>
            {/* کمبوی واحد — عیناً `UnitSelector` در FormWindow.xaml:
                Height=38 · Padding=6,5 · CornerRadius=11 ·
                BorderBrush=SideLine 1px · Background=SideCream ·
                hover → BorderBrush=SideSage ·
                badge 26×26 r9 با SideBadgeGradient #4E6A18→#3D5412 ·
                عنوان fs12.5 medium (SideInk) · زیرنویس fs10 (SideMuted) ·
                شورون «▾» fs9 با margin 6,0,2,0 */}
            <button
              type="button"
              onClick={() => setUnitMenuOpen((v) => !v)}
              ref={unitTrigger}
              aria-label={`انتخاب واحد — ${currentUnit.title}`}
              aria-haspopup="listbox"
              aria-expanded={unitMenuOpen}
              className={cn(
                "flex w-full items-center text-start transition-colors",
                // رنگ قاب صریح: کلاس برهنهٔ `border` رنگ پیش‌فرض Tailwind
                // (خاکستری روشن) را می‌گرفت و روی زمینهٔ تیره هالهٔ سفید می‌ساخت.
                // XAML: BorderBrush=SideLine، hover → SideSage.
                "border border-sidebar-line hover:border-sidebar-sage",
                unitMenuOpen && "!border-sidebar-accent"
              )}
              style={{ height: 38, padding: "5px 6px", gap: 8, borderRadius: 11 }}
            >
              <span
                className="grid flex-none place-items-center font-bold text-sidebar-badge-ink"
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 9,
                  fontSize: "0.8125rem",
                  // SideBadgeGradient: StartPoint 0.15,0 → EndPoint 0.85,1
                  backgroundImage:
                    "linear-gradient(135deg, hsl(var(--side-badge-0)) 0%, hsl(var(--side-badge-1)) 100%)"
                }}
              >
                {toPersianDigits(UNITS.indexOf(currentUnit) + 1)}
              </span>
              <span className="min-w-0 flex-1 leading-[1.35]">
                <span
                  className="block truncate font-medium text-sidebar-ink"
                  style={{ fontSize: "0.78125rem" }}
                >
                  {currentUnit.title}
                </span>
                <span className="block truncate text-sidebar-muted" style={{ fontSize: "0.625rem" }}>
                  {toPersianDigits(currentUnit.count)} فرم · {toPersianDigits(groups.length)} زیربخش
                </span>
              </span>
              <ChevronDown
                className={cn("flex-none text-sidebar-sage transition-transform", unitMenuOpen && "rotate-180")}
                style={{ width: 9, height: 9, marginInlineEnd: 2 }}
              />
            </button>

            {unitMenuOpen && (
              <div
                role="listbox"
                aria-label="واحدها"
                className="absolute inset-x-0 top-full z-30 mt-1 max-h-[min(18rem,45dvh)] overflow-y-auto rounded-xl border border-sidebar-line bg-sidebar-menu p-1 shadow-card animate-menu-in"
              >
                {UNITS.map((unit) => {
                  const active = unit.sectionKey === currentUnit.sectionKey;
                  return (
                    <button
                      key={unit.sectionKey}
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setUnitMenuOpen(false);
                        setSearch("");
                        navigate(`/forms/${unit.code}${location.search.includes("guest=1") ? "?guest=1" : ""}`);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors",
                        active ? "bg-sidebar-lime-soft text-sidebar-accent" : "text-sidebar-ink hover:bg-sidebar-hover"
                      )}
                    >
                      <span className="min-w-0 flex-1 whitespace-normal break-words text-start">{unit.title}</span>
                      <span className="text-2xs text-sidebar-muted">{toPersianDigits(unit.count)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {!railCollapsed && (
        <>
          {/* جست‌وجو + باز/بست همه */}
          <div className="flex items-center gap-1 px-1.5 pb-1">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جست‌وجوی فرم…"
              aria-label="جست‌وجوی فرم در این واحد"
              className="h-7 w-full rounded-md border border-sidebar-line bg-sidebar-cream px-2 text-2xs text-sidebar-ink placeholder:text-sidebar-placeholder focus:outline-none focus:ring-1 focus:ring-sidebar-accent/60"
            />
            <IconTip label={allOpen ? "بستن همهٔ شاخه‌ها" : "باز کردن همهٔ شاخه‌ها"} side="left">
              <button
                onClick={toggleAll}
                className="grid h-7 w-6 flex-none place-items-center rounded-md text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink"
                aria-label={allOpen ? "بستن همهٔ شاخه‌ها" : "باز کردن همهٔ شاخه‌ها"}
              >
                {allOpen ? <ChevronsDownUp className="h-3.5 w-3.5" /> : <ChevronsUpDown className="h-3.5 w-3.5" />}
              </button>
            </IconTip>
          </div>

          {/* درخت گروه/فرم */}
          <ul className="flex-1 overflow-y-auto px-1.5 pb-2">
            {visibleGroups.map((group) => {
              const open = openGroups.includes(group.title) || !!search.trim();
              const GroupIcon = GROUP_ICONS[group.icon] ?? Layers3;
              return (
                <li key={group.title} className="mb-0.5">
                  {/* سرگروه — عیناً `.f-grp` نسخهٔ اصلی:
                      padding 5px 10px · gap 8px · radius 9px ·
                      قرص آیکن ۲۲×۲۲ r8 با lime-soft + border #dcf47f66 ·
                      چورون ۱۳×۱۳ stroke 1.9 ·
                      گروه باز → آیکن گرادیان forest + چورون rotate(-90) */}
                  <button
                    onClick={() => toggleGroup(group.title)}
                    aria-expanded={open}
                    className="flex w-full items-center rounded-[9px] text-[0.78125rem] text-sidebar-ink-soft transition-colors hover:bg-sidebar-hover"
                    style={{ gap: 8, padding: "5px 10px" }}
                  >
                    <ChevronDown
                      className={cn(
                        "flex-none transition-transform",
                        !open && "-rotate-90"
                      )}
                      style={{ width: 13, height: 13, strokeWidth: 1.9 }}
                    />
                    <span
                      className="grid flex-none place-items-center transition-colors"
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 8,
                        border: "1px solid rgba(220,244,127,0.4)",
                        fontSize: "0.75rem",
                        // .f-grp .gi { background: lime-soft; color: forest }
                        // .f-grp.open .gi { background: linear-gradient(160deg, forest, forest-deep); color: lime }
                        // HSL محاسبه‌شده از Palette.Olive.xaml (نه توکن سراسری،
                        // چون --forest/--lime-soft در تم روشن ارزش دیگری دارند):
                        //   forest=#C9E08C · forest-deep=#A9C46A · lime-soft=#39421F
                        background: open
                          ? "linear-gradient(160deg, #6e7d3f 0%, #39421f 100%)"
                          : "hsl(var(--side-lime-soft))",
                        color: open ? "hsl(var(--side-accent))" : "hsl(var(--forest))"
                      }}
                    >
                      <GroupIcon style={{ width: 13, height: 13 }} />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-start">{group.title}</span>
                    <span className="flex-none text-2xs text-sidebar-muted">
                      {toPersianDigits(group.items.length)}
                    </span>
                  </button>

                  {open && (
                    /* `.f-grp-items`: padding 1px 0 7px · آیتم‌ها
                       padding-inline-start 34px (مارجین 34,0,4,0 در XAML) */
                    <ul
                      className="relative m-0 list-none"
                      style={{ padding: "1px 0 7px" }}
                    >
                      {/* ستون فقرات درخت: خط عمودی ۱.۵px در inset-inline-start 21px.
                          در XAML: <Border Width=1.5 Background=TreeLine Margin="21,2,0,4" /> */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute"
                        style={{
                          insetInlineStart: 21,
                          insetBlock: "2px 4px",
                          borderInlineStart: "1.5px solid hsl(var(--side-tree-line))",
                          opacity: 0.9
                        }}
                      />
                      {group.items.map((item) => {
                        const form = formOf(item.code);
                        return (
                          <li
                            key={item.code}
                            className="group/item relative"
                            style={{ paddingInlineStart: 34 }}
                          >
                            <NavLink
                              to={`/forms/${item.code}${location.search.includes("guest=1") ? "?guest=1" : ""}`}
                              className={({ isActive }) =>
                                cn(
                                  "relative block truncate transition-colors",
                                  isActive ? "font-bold" : "text-sidebar-muted hover:text-sidebar-forest"
                                )
                              }
                              style={({ isActive }) => ({
                                borderRadius: 9,
                                padding: "5px 8px",
                                fontSize: "0.78125rem",
                                marginInlineEnd: 4,
                                ...(isActive
                                  ? {
                                      // ActiveItemGradient: #39421F → #464F28
                                      backgroundImage:
                                        "linear-gradient(90deg, hsl(var(--side-active-0)) 0%, hsl(var(--side-active-1)) 100%)",
                                      color: "hsl(var(--side-ink))",
                                      boxShadow: "0 5px 12px -9px rgba(17,77,62,0.8)"
                                    }
                                  : {})
                              })}
                              title={`${form.title} — ${form.code}`}
                            >
                              {({ isActive }) => (
                                <>
                                  {/* زانوی افقی: XAML تیک را با HorizontalAlignment=Left و
                                      Margin="21,0,0,0" می‌گذارد — یعنی از همان x ستون فقرات
                                      شروع می‌شود و به سمت آیتم می‌آید. آیتم فعال: Width=11 و
                                      رنگ SideForest. */}
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute"
                                    style={{
                                      // ستون فقرات ۲۱px از لبهٔ inline-start و آیتم ۳۴px
                                      // است؛ پس تیک باید ۱۳px بیرون‌تر از لبهٔ آیتم شروع
                                      // شود تا روی ستون بیفتد (XAML: Margin 21,0,0,0 + Left).
                                      insetInlineStart: -13,
                                      insetBlockStart: "50%",
                                      width: isActive ? 11 : 10,
                                      borderBlockStart: `1.5px solid ${
                                        isActive ? "hsl(var(--side-accent))" : "hsl(var(--side-tree-line))"
                                      }`
                                    }}
                                  />
                                  {/* XAML: <TextBlock Text="{Binding Title}" /> — کد فرم
                                      فقط در ToolTip است، نه در ردیف. */}
                                  {form.title}
                                </>
                              )}
                            </NavLink>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
            {visibleGroups.length === 0 && (
              <li className="px-2 py-3 text-2xs text-sidebar-muted">فرمی با این نام پیدا نشد.</li>
            )}
          </ul>

          {/* ناوبری پایه + کاربر */}
          <div className="space-y-0.5 border-t border-sidebar-line p-1.5">
            <SideLink to="/" icon={LayoutDashboard} label="داشبورد" />
            <SideLink to="/settings" icon={Settings} label="تنظیمات" />
            {user && (
              <div className="mt-1 flex items-center gap-1.5 rounded-lg bg-sidebar-cream p-1.5">
                <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-sidebar-accent text-2xs font-bold text-sidebar-badge-ink">
                  {user.displayName.slice(0, 1)}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-2xs font-bold">{user.displayName}</span>
                  <span className="block truncate text-2xs text-sidebar-muted">{user.role}</span>
                </span>
                <IconTip label="خروج از حساب" side="left">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-sidebar-muted hover:bg-sidebar-hover hover:text-danger"
                    onClick={() => {
                      signOut();
                      navigate("/login");
                    }}
                    aria-label="خروج از حساب"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </Button>
                </IconTip>
              </div>
            )}
          </div>
        </>
      )}

      {railCollapsed && (
        <div className="mt-auto flex flex-col items-center gap-1 p-1.5">
          <NavLink to="/" aria-label="داشبورد" className="grid h-8 w-8 place-items-center rounded-lg text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink">
            <LayoutDashboard className="h-4 w-4" />
          </NavLink>
          <NavLink to="/settings" aria-label="تنظیمات" className="grid h-8 w-8 place-items-center rounded-lg text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink">
            <Settings className="h-4 w-4" />
          </NavLink>
        </div>
      )}
    </aside>
  );
}

function SideLink({ to, icon: Icon, label }: { to: string; icon: typeof LayoutDashboard; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors",
          isActive
            ? "bg-sidebar-lime-soft font-bold text-sidebar-accent"
            : "text-sidebar-ink/85 hover:bg-sidebar-hover hover:text-sidebar-ink"
        )
      }
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </NavLink>
  );
}
