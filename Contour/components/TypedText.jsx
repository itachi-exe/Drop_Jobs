"use client";

import { useTypewriter } from "../lib/useTypewriter";

export default function TypedText({ text, className }) {
  const shown = useTypewriter(text);
  return <span className={className}>{shown}</span>;
}
