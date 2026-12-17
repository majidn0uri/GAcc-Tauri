import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-forest text-lime-soft shadow-rest hover:bg-forest-deep active:translate-y-px",
        secondary:
          "border border-line bg-cream text-ink shadow-rest hover:bg-mint/60 hover:border-line-strong/50",
        ghost: "text-ink-soft hover:bg-mint/70 hover:text-forest",
        danger: "bg-danger text-white shadow-rest hover:bg-danger/90",
        outline:
          "border border-forest/40 bg-transparent text-forest hover:bg-mint/70"
      },
      size: {
        default: "h-9 px-3.5",
        sm: "h-7.5 px-2.5 text-xs",
        lg: "h-11 px-5 text-[0.9375rem]",
        icon: "h-8 w-8"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
