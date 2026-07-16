import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { MotionProvider } from "@/components/layout/motion-provider";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import "./globals.css";

const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans-loaded",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display-loaded",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-loaded",
});

export const metadata: Metadata = {
  title: {
    default: "Clipeus — Protect AI crypto agents",
    template: "%s · Clipeus",
  },
  description:
    "Clipeus is a lightweight security gateway that detects prompt injection and manipulation before AI agents take financial actions.",
  keywords: [
    "prompt injection",
    "AI agent security",
    "crypto agents",
    "MCP",
    "OKX Genesis",
  ],
  icons: {
    icon: [{ url: "/logo.png", type: "image/png" }],
    apple: "/logo.png",
  },
  openGraph: {
    title: "Clipeus",
    description:
      "Scan agent inputs for prompt injection before financial decisions. Deterministic. Explainable. Fast.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body className="font-sans antialiased">
        <div className="relative min-h-screen overflow-x-hidden">
          <div className="pointer-events-none absolute inset-0 grid-fade opacity-60" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(109,74,255,0.16),transparent_60%)]" />
          <MotionProvider>
            <ScrollProgress />
            <Navbar />
            <main className="relative">{children}</main>
            <Footer />
          </MotionProvider>
        </div>
      </body>
    </html>
  );
}
