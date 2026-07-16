"use client";

import { useEffect, useState } from "react";

const Chev = () => (
  <svg className="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function WsNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("menu-open");
    };
  }, [open]);

  return (
    <nav className={`nav${scrolled ? " scrolled" : ""}`} id="site-nav" aria-label="Primary">
      <a className="brand" href="#top" aria-label="Clipeus home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png?v=2" alt="" width={56} height={56} style={{ objectFit: "contain" }} />
        <span className="brand-name">Clipeus</span>
      </a>
      <div className="nav-links">
        <div className="nav-item">
          <a href="#platform" aria-haspopup="true">
            Platform
            <Chev />
          </a>
          <div className="dropdown">
            <div className="dropdown-inner" role="group" aria-label="Platform menu">
              <a className="dd-row" href="#platform">
                <span className="dd-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 11c1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3 1.3 3 3 3zm-8 0c1.7 0 3-1.3 3-3S9.7 5 8 5 5 6.3 5 8s1.3 3 3 3zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5c0-2.3-4.7-3.5-7-3.5zm8 0c-.3 0-.6 0-1 .1 1.2.8 2 2 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z" stroke="currentColor" strokeWidth="1.3" /></svg>
                </span>
                <span><strong>For Task Agents</strong><span className="dd-sub">Screen scraped pages &amp; task text</span></span>
              </a>
              <a className="dd-row" href="#platform">
                <span className="dd-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" /><path d="m8 10 2.5 2L8 14M13 14h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                <span><strong>For Wallet Signers</strong><span className="dd-sub">Gate the signature, not the agent</span></span>
              </a>
              <a className="dd-row" href="#platform">
                <span className="dd-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 5l-2 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                <span><strong>For MCP &amp; REST</strong><span className="dd-sub">One endpoint, any stack</span></span>
              </a>
              <a className="dd-row" href="#enterprise">
                <span className="dd-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="6" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.5" /><circle cx="18" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.5" /><circle cx="12" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.5" /><path d="M7.8 7.8 10.4 16M16.2 7.8 13.6 16M8.5 6h7" stroke="currentColor" strokeWidth="1.3" /></svg>
                </span>
                <span><strong>Rules as data</strong><span className="dd-sub">Add detections as JSON files</span></span>
              </a>
              <a className="dd-row" href="#walkthrough">
                <span className="dd-icon dd-icon-amber">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v3m0 12v3m9-9h-3M6 12H3m14.5-5.5-2 2m-7 7-2 2m11 0-2-2m-7-7-2-2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" /></svg>
                </span>
                <span><strong>Live scan</strong><span className="dd-sub">Hit the real API right here</span></span>
              </a>
            </div>
          </div>
        </div>
        <div className="nav-item">
          <a href="/docs" aria-haspopup="true">
            Resources
            <Chev />
          </a>
          <div className="dropdown">
            <div className="dropdown-inner" role="group" aria-label="Resources menu">
              <a className="dd-row" href="/docs"><span><strong>API Docs</strong><span className="dd-sub">Request &amp; response schema</span></span></a>
              <a className="dd-row" href="/architecture"><span><strong>Architecture</strong><span className="dd-sub">Normalize → rules → score</span></span></a>
              <a className="dd-row" href="/about"><span><strong>About</strong><span className="dd-sub">OKX.AI Genesis submission</span></span></a>
              <a className="dd-row" href="/playground"><span><strong>Playground</strong><span className="dd-sub">Full scanner UI</span></span></a>
            </div>
          </div>
        </div>
        <a href="#principles">Principles</a>
        <a href="/playground">Playground</a>
      </div>
      <div className="nav-right">
        <a className="nav-signin" href="/docs">Docs</a>
        <a className="btn btn-amber btn-sm" href="/playground">Open playground</a>
        <button
          className="nav-burger"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div
        className={`mobile-menu${open ? " open" : ""}`}
        id="mobile-menu"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
      >
        <a href="#platform">Platform</a>
        <a href="#enterprise">Rules as data</a>
        <a href="#principles">Principles</a>
        <a href="/playground">Playground</a>
        <a href="/docs">Docs</a>
        <a className="btn btn-amber" href="/playground">Open playground</a>
      </div>
    </nav>
  );
}
