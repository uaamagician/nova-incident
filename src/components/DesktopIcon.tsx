"use client";

import { useRef } from "react";
import { AppId, APP_META } from "@/lib/types";
import AppIcon from "./AppIcon";

const DRAG_THRESHOLD = 4;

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
      className="absolute flex flex-col items-center gap-1.5 w-20 p-2 rounded cursor-default select-none hover:bg-white/10 focus:bg-white/15 outline-none touch-none"
    >
      <span className="w-10 h-10 rounded-md border border-white/15 bg-white/5 flex items-center justify-center text-[#9fe8c7]">
        <AppIcon id={appId} className="w-6 h-6" />
      </span>
      <span className="text-xs text-[#d8dbe6] drop-shadow text-center font-mono">
        {meta.label}
      </span>
    </button>
  );
}
