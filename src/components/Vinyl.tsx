"use client";

import { useState } from "react";
import { coverSrc, type Track } from "@/lib/music";

// A spinning record with a tonearm; the cover image becomes the record label.
export default function Vinyl({ track, playing, size = 220 }: { track: Track | null; playing: boolean; size?: number }) {
  const [failed, setFailed] = useState<string | null>(null);
  const showImg = track && failed !== track.id;
  const grooves = [92, 84, 76, 68, 60];
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div className={`absolute inset-0 ${playing ? "vins-spin" : ""}`} style={{ animationPlayState: playing ? "running" : "paused" }}>
        <svg viewBox="0 0 200 200" width={size} height={size}>
          <defs>
            <clipPath id="vinyl-label">
              <circle cx="100" cy="100" r="40" />
            </clipPath>
            <linearGradient id="vinyl-shine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="98" fill="#141414" />
          {grooves.map((r) => (
            <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#2b2b2b" strokeWidth="1" />
          ))}
          <circle cx="100" cy="100" r="98" fill="url(#vinyl-shine)" />
          {showImg ? (
            <image
              href={coverSrc(track.id)}
              x="60"
              y="60"
              width="80"
              height="80"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#vinyl-label)"
              onError={() => setFailed(track.id)}
            />
          ) : (
            <circle cx="100" cy="100" r="40" fill="#ff7eb6" />
          )}
          <circle cx="100" cy="100" r="40" fill="none" stroke="#0a0a0a" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="5" fill="#0d0d0d" />
        </svg>
      </div>
      {/* tonearm */}
      <svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        className="absolute inset-0 pointer-events-none"
        style={{
          transformOrigin: "88% 10%",
          transform: playing ? "rotate(0deg)" : "rotate(-26deg)",
          transition: "transform 0.7s ease",
        }}
      >
        <circle cx="176" cy="22" r="9" fill="#bdbdbd" />
        <line x1="176" y1="22" x2="124" y2="132" stroke="#d6d6d6" strokeWidth="4" strokeLinecap="round" />
        <rect x="116" y="128" width="14" height="22" rx="3" fill="#8a8a8a" transform="rotate(25 123 139)" />
      </svg>
    </div>
  );
}
