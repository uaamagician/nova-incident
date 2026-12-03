"use client";

import { useDesktopStore } from "@/lib/store";
import { APP_META } from "@/lib/types";
import { useEffect, useState } from "react";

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
    <div className="absolute bottom-0 left-0 right-0 h-12 bg-[#1b1e27]/95 border-t border-[#3a3f4b] flex items-center px-3 gap-2 z-[9999]">
      <div className="text-[#d8dbe6] text-sm font-medium px-2">開始</div>
      <div className="flex-1 flex items-center gap-2 overflow-x-auto">
        {windows.map((w) => (
          <button
            key={w.id}
            onClick={() => focusWindow(w.id)}
            className={`px-3 py-1 rounded text-xs text-[#d8dbe6] border border-[#3a3f4b] ${
              w.minimized ? "bg-[#1b1e27]" : "bg-[#2d323f]"
            } hover:bg-[#3a3f4b]`}
          >
            {APP_META[w.appId].icon} {APP_META[w.appId].label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 text-[#d8dbe6] text-xs">
        <span className={`w-2.5 h-2.5 rounded-full ${riskColor}`} title="風險值" />
        <span>{time}</span>
      </div>
    </div>
  );
}
