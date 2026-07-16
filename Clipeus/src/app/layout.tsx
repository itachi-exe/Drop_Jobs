import type { Metadata } from "next";
import "./globals.css";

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
    icon: [{ url: "/logo.png?v=2", type: "image/png" }],
    apple: "/logo.png?v=2",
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
    <html lang="en">
      <body className="font-sans antialiased">
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          precedence="default"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
        {children}
      </body>
    </html>
  );
}
