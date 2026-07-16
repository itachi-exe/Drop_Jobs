import Image from "next/image";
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
    sm: { box: "h-7 w-7", img: 20, text: "text-xs" },
    md: { box: "h-8 w-8", img: 24, text: "text-sm" },
    lg: { box: "h-11 w-11", img: 34, text: "text-base" },
    hero: { box: "h-16 w-16 md:h-20 md:w-20", img: 64, text: "text-lg" },
  }[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-black",
          dims.box,
        )}
      >
        <Image
          src="/logo.png"
          alt=""
          width={dims.img}
          height={dims.img}
          className="h-[78%] w-[78%] object-contain"
          priority={size === "hero" || size === "md"}
        />
      </span>
      {showWordmark && (
        <span className={cn("font-display font-semibold tracking-tight", dims.text)}>
          Clipeus
        </span>
      )}
    </span>
  );
}
