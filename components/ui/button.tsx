"use client";

import { cn } from "@/lib/cn";
import { type ButtonHTMLAttributes, forwardRef } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "gold" | "ghost" | "outline" | "danger" | "soft";
  size?: "sm" | "md" | "lg" | "icon";
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { className, variant = "primary", size = "md", ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap",
        size === "sm" && "h-8 px-3 text-xs rounded-[10px]",
        size === "md" && "h-10 px-4 text-sm rounded-[10px]",
        size === "lg" && "h-12 px-5 text-sm rounded-[10px]",
        size === "icon" && "h-9 w-9 rounded-[10px]",
        variant === "primary" && "bg-primary text-white hover:bg-primary-light",
        variant === "gold" && "bg-accent text-primary hover:brightness-95",
        variant === "ghost" && "hover:bg-line/70 text-ink",
        variant === "outline" && "border border-line bg-surface hover:bg-bg text-ink",
        variant === "danger" && "bg-danger text-white hover:opacity-90",
        variant === "soft" && "bg-primary/8 text-primary hover:bg-primary/12",
        className
      )}
      {...props}
    />
  );
});
