import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/shared/reveal";

const resources = [
  {
    href: "/docs",
    title: "API Reference",
    body: "The full POST /api/scan contract: request shape, response shape, scoring bands, error codes.",
  },
  {
    href: "/architecture",
    title: "Architecture",
    body: "How a scan actually flows: normalize → rule engine → scoring → JSON response.",
  },
  {
    href: "/about",
    title: "About Clipeus",
    body: "The product stance, what we refused to build, and the OKX.AI Genesis context.",
  },
];

export function ResourcesRow() {
  return (
    <section className="bg-on-light-bg-alt px-5 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-on-light-text text-2xl font-semibold tracking-tight md:text-3xl">
              Go deeper
            </h2>
            <Link href="/docs">
              <Button variant="secondary">Read the docs</Button>
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {resources.map((item, i) => (
            <Reveal key={item.href} delay={i * 0.08}>
              <Link href={item.href} className="group block h-full">
                <Card tone="light" className="flex h-full flex-col">
                  <CardTitle className="text-on-light-text">{item.title}</CardTitle>
                  <CardDescription className="text-on-light-muted flex-1">
                    {item.body}
                  </CardDescription>
                  <span className="text-violet-600 mt-4 inline-flex items-center gap-1 text-sm font-medium">
                    Explore
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
