import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function IconChip({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "bg-accent-soft text-accent inline-flex h-10 w-10 items-center justify-center rounded-xl",
        className,
      )}
    >
      <Icon className="h-5 w-5" />
    </span>
  );
}
