"use client";

import { useEffect, useState } from "react";

export default function BootLine({ text }: { text: string }) {
  const [shown, setShown] = useState("");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(text);
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [text]);

  return (
    <div className="font-mono text-xs text-[#3ddc97]/80">
      <span>{shown}</span>
      <span className="inline-block w-[0.6ch] h-[1em] align-text-bottom bg-[#3ddc97]/80 ml-0.5 animate-pulse" />
    </div>
  );
}
