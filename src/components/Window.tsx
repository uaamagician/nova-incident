"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { WindowState, APP_META } from "@/lib/types";
import { useDesktopStore } from "@/lib/store";
import AppIcon from "./AppIcon";

export default function Window({
  win,
  children,
}: {
  win: WindowState;
  children: React.ReactNode;
}) {
  const closeWindow = useDesktopStore((s) => s.closeWindow);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const moveWindow = useDesktopStore((s) => s.moveWindow);
  const minimizeWindow = useDesktopStore((s) => s.minimizeWindow);
  const dragRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null);

  if (win.minimized) return null;

  const meta = APP_META[win.appId];

  function onDragStart(e: React.MouseEvent) {
    focusWindow(win.id);
    dragRef.current = { startX: e.clientX, startY: e.clientY, ox: win.x, oy: win.y };
    window.addEventListener("mousemove", onDragMove);
    window.addEventListener("mouseup", onDragEnd);
  }
  function onDragMove(e: MouseEvent) {
    const d = dragRef.current;
    if (!d) return;
    moveWindow(win.id, d.ox + (e.clientX - d.startX), d.oy + (e.clientY - d.startY));
  }
  function onDragEnd() {
    dragRef.current = null;
    window.removeEventListener("mousemove", onDragMove);
    window.removeEventListener("mouseup", onDragEnd);
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.15 }}
      onMouseDown={() => focusWindow(win.id)}
      className="absolute flex flex-col rounded-lg border border-[#3a3f4b] bg-[#1b1e27] shadow-2xl overflow-hidden"
      style={{
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      }}
    >
      <div
        onMouseDown={onDragStart}
        className="flex items-center justify-between px-3 py-2 bg-[#1f2330] cursor-move select-none border-b border-[#3a3f4b]"
      >
        <span className="text-xs font-mono text-[#c3c7d1] flex items-center gap-2">
          <AppIcon id={win.appId} className="w-3.5 h-3.5 text-[#9fe8c7]" />
          <span>{meta.label}</span>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => minimizeWindow(win.id)}
            className="w-5 h-5 rounded-sm bg-[#2d323f] text-xs text-[#9aa0b0] hover:bg-[#3a3f4b] hover:text-[#d8dbe6]"
          >
            _
          </button>
          <button
            onClick={() => closeWindow(win.id)}
            className="w-5 h-5 rounded-sm bg-[#2d323f] text-xs text-[#9aa0b0] hover:bg-[#7a2b2b] hover:text-[#f0d8d8]"
          >
            ×
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-[#14161d] text-[#d8dbe6]">
        {children}
      </div>
    </motion.div>
  );
}
