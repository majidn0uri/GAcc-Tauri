import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ Badge */
export function Badge({
  className,
  tone = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "good" | "warn" | "danger" | "forest";
}) {
  const tones = {
    neutral: "bg-sand text-ink-soft",
    good: "bg-mint text-forest",
    warn: "bg-warn-soft text-warn",
    danger: "bg-danger-soft text-danger",
    forest: "bg-forest text-lime-soft"
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-medium",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ Separator */
export function Separator({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("h-px w-full bg-line", className)} />;
}

/* ------------------------------------------------------------------ Skeleton */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-sand/70", className)} />;
}

/* ------------------------------------------------------------------ Alert */
export function Alert({
  tone = "danger",
  children
}: {
  tone?: "danger" | "warn" | "info";
  children: React.ReactNode;
}) {
  const tones = {
    danger: "border-danger/30 bg-danger-soft/70 text-danger",
    warn: "border-warn/30 bg-warn-soft/80 text-warn",
    info: "border-forest/20 bg-mint text-forest"
  } as const;
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn("flex items-start gap-2 rounded-lg border px-3 py-2 text-xs leading-6", tones[tone])}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ Checkbox */
export const Checkbox = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    type="checkbox"
    className={cn(
      "h-4 w-4 cursor-pointer appearance-none rounded border border-line-strong/70 bg-cream transition-colors",
      "checked:border-forest checked:bg-forest",
      "checked:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20d%3D%22M3.5%208.5l3%203%206-6%22%20fill%3D%22none%22%20stroke%3D%22%23dcf47f%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22/%3E%3C/svg%3E')] checked:bg-center checked:bg-no-repeat",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
      className
    )}
    {...props}
  />
));
Checkbox.displayName = "Checkbox";

/* ------------------------------------------------------------------ PageTitle */
export function PageTitle({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    document.title = `${children} — سامانهٔ حسابداری سازمانی`;
  }, [children]);
  return null;
}
