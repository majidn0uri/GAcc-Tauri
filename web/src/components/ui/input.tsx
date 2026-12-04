import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      aria-invalid={invalid || undefined}
      className={cn(
        "flex h-9 w-full rounded-lg border border-input bg-cream px-3 py-1 text-sm text-ink shadow-rest transition-colors",
        "placeholder:text-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-forest",
        "disabled:cursor-not-allowed disabled:opacity-60",
        invalid && "border-danger/70 focus-visible:ring-danger/40 focus-visible:border-danger",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
