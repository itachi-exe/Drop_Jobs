import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type SurfaceCardProps = {
  children: ReactNode;
  className?: string;
};

export function SurfaceCard({ children, className }: SurfaceCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className={cn(
        "spotlight-card min-w-0 rounded-lg border border-line-700 bg-ink-800 p-5 shadow-2xl shadow-black/20",
        "transition-colors hover:border-action/40",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
