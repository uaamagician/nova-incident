"use client";

import { useState } from "react";
import { coverSrc, type Track } from "@/lib/music";

// Album art with a gradient fallback until a real image is dropped into public/covers/.
export default function Cover({ track, className = "" }: { track: Track | null; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!track) {
    return <div className={`bg-[#2a2a2a] flex items-center justify-center text-[#6a6a6a] ${className}`}>♪</div>;
  }
  if (failed === track.id) {
    return (
      <div className={`bg-gradient-to-br ${track.color} flex items-center justify-center text-white/90 ${className}`}>♪</div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={coverSrc(track.id)}
      alt={track.title}
      className={`object-cover ${className}`}
      onError={() => setFailed(track.id)}
    />
  );
}
