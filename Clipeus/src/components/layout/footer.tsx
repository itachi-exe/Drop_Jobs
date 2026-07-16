import Link from "next/link";
import { BrandMark } from "@/components/shared/logo";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/playground", label: "Playground" },
      { href: "/docs", label: "API Docs" },
      { href: "/architecture", label: "Architecture" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/about", label: "About" },
      { href: "/docs#request", label: "Request schema" },
      { href: "/docs#response", label: "Response schema" },
    ],
  },
  {
    title: "Hackathon",
    links: [
      { href: "/about#okx", label: "OKX.AI Genesis" },
      { href: "https://github.com", label: "Source", external: true },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-accent/10 bg-void border-t">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div>
          <BrandMark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            A lightweight security gateway that analyzes agent inputs for prompt injection
            before financial actions execute.
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
              {column.title}
            </p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  {"external" in link && link.external ? (
                    <a
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-foreground"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-cta/30 border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Clipeus. Built for OKX.AI Genesis.</span>
          <span className="font-mono">Analyzes. Never decides.</span>
        </div>
      </div>
    </footer>
  );
}
