import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Card({
  className,
  tone = "dark",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { tone?: "dark" | "light" }) {
  return (
    <div
      className={cn(
        "rounded-2xl p-6 transition-all duration-300 hover:-translate-y-0.5",
        tone === "dark" &&
          "glass hover:border-accent/40 hover:shadow-[0_16px_40px_rgba(10,7,20,0.45)]",
        tone === "light" &&
          "glass-light hover:border-violet-400/50 hover:shadow-[0_16px_40px_rgba(10,7,20,0.14)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("font-display text-lg font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-2 text-sm leading-relaxed text-muted", className)} {...props} />;
}
