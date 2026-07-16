import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
        Route not found
      </h1>
      <p className="mt-3 max-w-md text-muted">
        That path isn&apos;t part of Clipeus. Head home or open the playground.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/">
          <Button>Home</Button>
        </Link>
        <Link href="/playground">
          <Button variant="secondary">Playground</Button>
        </Link>
      </div>
    </div>
  );
}
