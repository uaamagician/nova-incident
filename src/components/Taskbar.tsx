"use client";

import { useDesktopStore } from "@/lib/store";
import { APP_META, AppId } from "@/lib/types";
import { useEffect, useState } from "react";
import AppIcon from "./AppIcon";

const ALWAYS_UNLOCKED: AppId[] = ["mail", "browser", "terminal", "assistant", "notes", "folder", "trash"];
const MENU_ORDER: AppId[] = ["mail", "browser", "notes", "terminal", "assistant", "folder", "wallet", "trash"];

export default function Taskbar() {
  const windows = useDesktopStore((s) => s.windows);
  const focusWindow = useDesktopStore((s) => s.focusWindow);
  const openApp = useDesktopStore((s) => s.openApp);
  const risk = useDesktopStore((s) => s.game.risk);
  const money = useDesktopStore((s) => s.game.money);
  const unlockedApps = useDesktopStore((s) => s.game.unlockedApps);
  const readMail = useDesktopStore((s) => s.game.readMail);
  const [time, setTime] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  const riskColor = risk >= 70 ? "bg-red-500" : risk >= 35 ? "bg-yellow-500" : "bg-emerald-500";
  const menuApps = MENU_ORDER.filter((id) => ALWAYS_UNLOCKED.includes(id) || unlockedApps.includes(id));

  return (
    <>
      {menuOpen && (
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => setMenuOpen(false)} />
          <div className="absolute bottom-14 left-3 w-56 z-[9999] rounded-xl border border-white/10 bg-[#12151c]/95 backdrop-blur-md p-2 shadow-2xl vins-slide-in font-mono">
            <div className="px-2 py-1.5 text-[10px] tracking-widest text-[#3ddc97]">APPLICATIONS</div>
            {menuApps.map((id) => (
              <button
                key={id}
                onClick={() => {
                  openApp(id);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-xs text-[#d8dbe6] hover:bg-white/10"
              >
                <AppIcon id={id} className="w-4 h-4 text-[#9fe8c7]" />
                {APP_META[id].label}
              </button>
            ))}
            <div className="mt-1.5 pt-2 border-t border-white/10 px-2 pb-1 text-[10px] text-[#7a8094] flex justify-between">
              <span>已讀信件 {readMail.length}</span>
              <span>NT${money.toLocaleString()}</span>
            </div>
          </div>
        </>
      )}
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-[#12151c]/90 backdrop-blur-md border-t border-white/10 flex items-center px-3 gap-3 z-[9999] font-mono">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className={`text-xs font-semibold px-3 py-1.5 rounded-md tracking-tight transition-colors ${
            menuOpen ? "bg-[#3ddc97]/20 text-[#3ddc97]" : "text-[#3ddc97] hover:bg-white/10"
          }`}
        >
          VINS_OS
        </button>
        <div className="w-px h-5 bg-white/10" />
        <div className="flex-1 flex items-center gap-2 overflow-x-auto">
          {windows.map((w) => (
            <button
              key={w.id}
              onClick={() => focusWindow(w.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs border ${
                w.minimized
                  ? "bg-transparent border-white/5 text-[#7a8094]"
                  : "bg-white/10 border-white/10 text-[#d8dbe6]"
              } hover:bg-white/15`}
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
    </>
  );
}
