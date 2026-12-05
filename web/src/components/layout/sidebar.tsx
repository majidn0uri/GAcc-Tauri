import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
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
export function Sidebar({ section }: { section?: string }) {
  const railCollapsed = useUI((s) => s.railCollapsed);
  const navigate = useNavigate();
  const user = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);

  const currentUnit = UNITS.find((u) => u.sectionKey === section) ?? UNITS[0];
  const forms = formsOfSection(currentUnit.sectionKey);
  const groups = getForm(forms[0]?.code).groups;

  const [unitMenuOpen, setUnitMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [openGroups, setOpenGroups] = useState<string[]>(
    groups.filter((g) => g.expanded).map((g) => g.title)
  );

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
          <div className="relative">
            <button
              type="button"
              onClick={() => setUnitMenuOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={unitMenuOpen}
              className="flex w-full items-center gap-2 rounded-xl bg-sidebar-mint px-2 py-1.5 text-right transition-colors hover:bg-sidebar-hover"
            >
              <span className="grid h-6 w-6 flex-none place-items-center rounded-md bg-sidebar-accent text-2xs font-bold text-sidebar-badge-ink">
                {toPersianDigits(UNITS.indexOf(currentUnit) + 1)}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-xs font-bold">{currentUnit.title}</span>
                <span className="block truncate text-2xs text-sidebar-muted">
                  {toPersianDigits(currentUnit.count)} فرم · {toPersianDigits(groups.length)} زیربخش
                </span>
              </span>
              <ChevronDown className={cn("h-3 w-3 flex-none text-sidebar-muted transition-transform", unitMenuOpen && "rotate-180")} />
            </button>

            {unitMenuOpen && (
              <div
                role="listbox"
                aria-label="واحدها"
                className="absolute inset-x-0 top-full z-30 mt-1 rounded-xl border border-sidebar-line bg-sidebar-menu p-1 shadow-card animate-menu-in"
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
                        navigate(`/forms/${unit.code}`);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs transition-colors",
                        active ? "bg-sidebar-lime-soft text-sidebar-accent" : "text-sidebar-ink hover:bg-sidebar-hover"
                      )}
                    >
                      <span>{unit.title}</span>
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
                  <button
                    onClick={() => toggleGroup(group.title)}
                    aria-expanded={open}
                    className="flex w-full items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-xs font-medium text-sidebar-ink transition-colors hover:bg-sidebar-hover"
                  >
                    <ChevronDown className={cn("h-3 w-3 text-sidebar-muted transition-transform", !open && "-rotate-90")} />
                    <GroupIcon className="h-3.5 w-3.5 text-sidebar-muted" />
                    <span className="flex-1 text-right">{group.title}</span>
                    <span className="text-2xs text-sidebar-muted">{toPersianDigits(group.items.length)}</span>
                  </button>

                  {open && (
                    <ul className="mt-0.5 space-y-0.5 pr-3">
                      {group.items.map((item) => {
                        const form = formOf(item.code);
                        return (
                          <li key={item.code}>
                            <NavLink
                              to={`/forms/${item.code}`}
                              className={({ isActive }) =>
                                cn(
                                  "block truncate rounded-lg border-r-2 px-2 py-1.5 text-xs transition-colors",
                                  isActive
                                    ? "border-sidebar-accent bg-sidebar-lime-soft font-bold text-sidebar-accent"
                                    : "border-transparent text-sidebar-ink/85 hover:bg-sidebar-hover hover:text-sidebar-ink"
                                )
                              }
                              title={`${form.title} — ${form.code}`}
                            >
                              {form.title}
                              <span className="mr-1 text-2xs opacity-60" dir="ltr">
                                {form.code.split("-").slice(1).join("-")}
                              </span>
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
