import { cn } from "@/lib/utils/cn";

export function BrandMark({
  className,
  size = "md",
  showWordmark = true,
}: {
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
  showWordmark?: boolean;
}) {
  const dims = {
    sm: { img: "h-14 w-14", text: "text-xs" },
    md: { img: "h-16 w-16", text: "text-sm" },
    lg: { img: "h-22 w-22", text: "text-base" },
    hero: { img: "h-32 w-32 md:h-40 md:w-40", text: "text-lg" },
  }[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png?v=2"
        alt=""
        className={cn("object-contain", dims.img)}
      />
      {showWordmark && (
        <span className={cn("font-display font-semibold tracking-tight", dims.text)}>
          Clipeus
        </span>
      )}
    </span>
  );
}
