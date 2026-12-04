"use client";

import { useRef } from "react";
import { AppId, APP_META } from "@/lib/types";
import AppIcon from "./AppIcon";

const DRAG_THRESHOLD = 4;

const TILE: Record<AppId, string> = {
  mail: "from-[#ffb3c6] to-[#ff7da0]",
  browser: "from-[#8fd3ff] to-[#3f9bf0]",
  notes: "from-[#fff1a8] to-[#ffc94d]",
  terminal: "from-[#9aa4b8] to-[#4b556b]",
  assistant: "from-[#c9b6ff] to-[#8a6cf0]",
  folder: "from-[#ffe08a] to-[#f5b231]",
  trash: "from-[#d6e4ee] to-[#9fb6c8]",
  wallet: "from-[#a8f0c0] to-[#47c97a]",
  settings: "from-[#cfd8e6] to-[#8497b5]",
  store: "from-[#ffc6a8] to-[#ff7a59]",
  gigs: "from-[#b9d4ff] to-[#4a78e0]",
  viewer: "from-[#b8e8ff] to-[#52b4ee]",
  archive: "from-[#ffe6a0] to-[#e8a526]",
  antivirus: "from-[#b9f0c8] to-[#2fb468]",
  music: "from-[#ffc2e6] to-[#e260b4]",
  knowledge: "from-[#d9f2a6] to-[#7cc23a]",
};

export default function DesktopIcon({
  appId,
  x,
  y,
  onOpen,
  onMove,
}: {
  appId: AppId;
  x: number;
  y: number;
  onOpen: (id: AppId) => void;
  onMove: (id: AppId, x: number, y: number) => void;
}) {
  const meta = APP_META[appId];
  const drag = useRef<{
    startX: number;
    startY: number;
    ox: number;
    oy: number;
    dragging: boolean;
  } | null>(null);

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    drag.current = { startX: e.clientX, startY: e.clientY, ox: x, oy: y, dragging: false };
    el.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    d.dragging = true;
    onMove(appId, Math.max(0, d.ox + dx), Math.max(0, d.oy + dy));
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (d?.dragging) e.preventDefault();
  }

  return (
    <button
      style={{ left: x, top: y }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onDoubleClick={() => onOpen(appId)}
      className="absolute flex flex-col items-center gap-1.5 w-20 p-2 rounded-md cursor-default select-none hover:bg-white/20 focus:bg-[#2f6fd8]/40 outline-none touch-none"
    >
      <span className={`w-12 h-12 rounded-2xl bg-gradient-to-b ${TILE[appId]} border-2 border-white/80 shadow-[0_3px_6px_rgba(0,40,100,0.35)] flex items-center justify-center text-white`}>
        <AppIcon id={appId} className="w-7 h-7 drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]" />
      </span>
      <span className="text-xs text-white text-center px-1.5 py-0.5 rounded bg-[#1f55c4]/60 [text-shadow:0_1px_2px_rgba(0,30,90,0.9)]">
        {meta.label}
      </span>
    </button>
  );
}
