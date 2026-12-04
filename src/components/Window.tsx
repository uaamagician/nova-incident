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
  const isTop = useDesktopStore((s) => Math.max(...s.windows.filter((w) => !w.minimized).map((w) => w.zIndex)) === win.zIndex);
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
      className={`absolute flex flex-col rounded-t-xl rounded-b-md overflow-hidden border-[3px] ${
        isTop
          ? "border-[#2a64d8] shadow-[0_16px_40px_-8px_rgba(0,30,90,0.55)]"
          : "border-[#7da2e6] shadow-[0_8px_20px_-8px_rgba(0,30,90,0.4)]"
      } bg-[#14161d]`}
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
        className={`flex items-center justify-between px-2.5 py-1.5 cursor-move select-none ${
          isTop
            ? "bg-gradient-to-b from-[#5a9bff] via-[#2f74ea] to-[#2160d6]"
            : "bg-gradient-to-b from-[#a9c4f2] to-[#86a7e4]"
        }`}
      >
        <span className="text-xs font-bold text-white flex items-center gap-2 [text-shadow:0_1px_1px_rgba(0,30,90,0.6)]">
          <AppIcon id={win.appId} className="w-4 h-4 text-white" />
          <span>{meta.label}</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => minimizeWindow(win.id)}
            className="w-5 h-5 rounded-[5px] border border-white/80 bg-gradient-to-b from-[#6aa5ff] to-[#2a66e0] text-xs leading-none text-white hover:brightness-110"
          >
            _
          </button>
          <button
            onClick={() => closeWindow(win.id)}
            className="w-5 h-5 rounded-[5px] border border-white/80 bg-gradient-to-b from-[#ff9a7a] to-[#e0452a] text-xs leading-none text-white hover:brightness-110"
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
