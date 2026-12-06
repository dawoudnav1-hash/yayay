import * as React from "react";
import { cn } from "@/lib/utils";
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn("w-full min-h-[44px] rounded-full border border-line bg-white px-4 text-sm placeholder:text-muted", className)} {...p} />
));
Input.displayName = "Input";
