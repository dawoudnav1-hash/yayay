"use client";
import * as D from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
export const Sheet = D.Root;
export const SheetTrigger = D.Trigger;
export const SheetClose = D.Close;
export function SheetContent({ side = "left", className, children, title = "Panel", ...p }: React.ComponentProps<typeof D.Content> & { side?: "left" | "bottom"; title?: string }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-40 bg-black/30" />
      <D.Content aria-describedby={undefined} className={cn("fixed z-50 bg-white shadow-xl", side === "left" ? "inset-y-0 left-0 w-[280px] border-r border-line" : "inset-x-0 bottom-0 max-h-[80vh] rounded-t-2xl border-t border-line overflow-y-auto", className)} {...p}>
        <D.Title className="sr-only">{title}</D.Title>
        {children}
      </D.Content>
    </D.Portal>
  );
}
