"use client";
import * as P from "@radix-ui/react-popover";
import { cn } from "@/lib/utils";
export const Popover = P.Root;
export const PopoverTrigger = P.Trigger;
export const PopoverAnchor = P.Anchor;
export function PopoverContent({ className, ...p }: React.ComponentProps<typeof P.Content>) {
  return <P.Portal><P.Content sideOffset={6} className={cn("z-50 w-80 rounded-2xl border border-line bg-white p-4 shadow-lg text-sm", className)} {...p} /></P.Portal>;
}
