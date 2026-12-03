"use client";

import { useDesktopStore } from "@/lib/store";
import { APP_META } from "@/lib/types";
import { useEffect, useState } from "react";
import AppIcon from "./AppIcon";

export default function Taskbar() {
  const windows = useDesktopStore((s) => s.windows);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const risk = useDesktopStore((s) => s.game.risk);
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
      );
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  const riskColor =
    risk >= 70 ? "bg-red-500" : risk >= 35 ? "bg-yellow-500" : "bg-emerald-500";

  return (
    <div className="absolute bottom-0 left-0 right-0 h-12 bg-[#14161d]/95 backdrop-blur border-t border-[#2a2e38] flex items-center px-3 gap-3 z-[9999] font-mono">
      <div className="text-[#3ddc97] text-xs font-semibold px-2 tracking-tight">
        VINS_OS
      </div>
      <div className="w-px h-5 bg-[#2a2e38]" />
      <div className="flex-1 flex items-center gap-2 overflow-x-auto">
        {windows.map((w) => (
          <button
            key={w.id}
            onClick={() => focusWindow(w.id)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs text-[#d8dbe6] border ${
              w.minimized
                ? "bg-transparent border-[#2a2e38] text-[#7a8094]"
                : "bg-[#2d323f] border-[#3a3f4b]"
            } hover:bg-[#3a3f4b]`}
          >
            <AppIcon id={w.appId} className="w-3.5 h-3.5" />
            {APP_META[w.appId].label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 text-[#9aa0b0] text-xs">
        <span className={`w-2 h-2 rounded-full ${riskColor}`} title="風險值" />
        <span>{time}</span>
      </div>
    </div>
  );
}
