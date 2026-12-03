import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Squircle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn("absolute inset-0 rounded-[inherit]", className)}
      {...props}
    />
  );
}
