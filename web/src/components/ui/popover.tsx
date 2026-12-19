import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils";

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 min-w-[10rem] max-w-[calc(100vw-1rem)] max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto rounded-xl border border-line bg-popover p-1.5 text-popover-foreground shadow-card animate-menu-in",
        className
      )}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
));
PopoverContent.displayName = "PopoverContent";

export const Popover = DropdownMenuPrimitive.Root;
export const PopoverTrigger = DropdownMenuPrimitive.Trigger;
export const PopoverItem = DropdownMenuPrimitive.Item;
export const PopoverSeparator = DropdownMenuPrimitive.Separator;
export { PopoverContent };
