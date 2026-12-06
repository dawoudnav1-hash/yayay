import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const v = cva("inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none min-h-[44px] px-5", {
  variants: {
    variant: {
      default: "bg-brand text-white hover:bg-brand/90",
      outline: "border border-line bg-white hover:bg-paper text-ink",
      ghost: "hover:bg-paper text-ink",
      danger: "border border-red-200 text-red-700 hover:bg-red-50 bg-white",
    },
    size: { default: "", sm: "min-h-[44px] md:min-h-[36px] px-3 text-xs", icon: "w-[44px] px-0" },
  },
  defaultVariants: { variant: "default", size: "default" },
});
export interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof v> {}
export const Button = React.forwardRef<HTMLButtonElement, BtnProps>(({ className, variant, size, ...p }, ref) => (
  <button ref={ref} className={cn(v({ variant, size }), className)} {...p} />
));
Button.displayName = "Button";
