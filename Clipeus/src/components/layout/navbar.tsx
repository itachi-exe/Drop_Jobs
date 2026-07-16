"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/shared/logo";
import { cn } from "@/lib/utils/cn";

const links = [
  { href: "/playground", label: "Playground" },
  { href: "/docs", label: "API" },
  { href: "/architecture", label: "Architecture" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 md:px-6">
      <div className="border-accent/20 bg-ink/72 mx-auto flex h-20 w-full max-w-6xl items-center justify-between rounded-2xl border px-4 shadow-[0_8px_30px_rgba(10,7,20,0.45)] backdrop-blur-xl md:px-5">
        <Link href="/" className="transition-opacity hover:opacity-90">
          <BrandMark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm transition-colors",
                pathname === link.href
                  ? "bg-accent-soft text-foreground"
                  : "text-muted hover:text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/docs">
            <Button variant="ghost" size="sm">
              Docs
            </Button>
          </Link>
          <Link href="/playground">
            <Button size="sm">Try playground</Button>
          </Link>
        </div>

        <button
          type="button"
          className="border-accent/20 rounded-lg border p-2 text-muted md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-accent/20 bg-ink/95 mx-auto mt-2 w-full max-w-6xl rounded-2xl border px-5 py-4 shadow-[0_8px_30px_rgba(10,7,20,0.45)] backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="hover:bg-accent-soft rounded-lg px-3 py-2 text-sm text-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            <Link href="/playground" onClick={() => setOpen(false)}>
              <Button className="mt-2 w-full" size="sm">
                Try playground
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
