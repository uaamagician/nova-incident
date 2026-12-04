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
          <div className="absolute bottom-14 left-3 w-56 z-[9999] rounded-t-xl rounded-b-md border-[3px] border-[#2a64d8] bg-[#f4f8ff] p-1.5 shadow-2xl vins-slide-in">
            <div className="px-2 py-1.5 mb-1 rounded bg-gradient-to-b from-[#4f93ff] to-[#2160d6] text-xs font-bold text-white">所有程式</div>
            {menuApps.map((id) => (
              <button
                key={id}
                onClick={() => {
                  openApp(id);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-xs text-[#1d2b4d] hover:bg-[#2f74ea] hover:text-white"
              >
                <AppIcon id={id} className="w-4 h-4" />
                {APP_META[id].label}
              </button>
            ))}
            <div className="mt-1.5 pt-2 border-t border-[#c9d8f5] px-2 pb-1 text-[10px] text-[#5a6b8f] flex justify-between">
              <span>已讀信件 {readMail.length}</span>
              <span>NT${money.toLocaleString()}</span>
            </div>
          </div>
        </>
      )}
      <div className="absolute bottom-0 left-0 right-0 h-11 bg-gradient-to-b from-[#3c86f5] via-[#2a68de] to-[#1f55c4] border-t-2 border-[#5a9bff] flex items-center pr-2 gap-2 z-[9999]">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className={`h-full pl-3 pr-5 rounded-r-2xl text-sm font-bold italic text-white tracking-tight [text-shadow:0_1px_2px_rgba(0,50,0,0.6)] bg-gradient-to-b from-[#5fd35a] via-[#3aa83a] to-[#2b8a2e] border-r-2 border-[#1f6b22] shadow-[inset_0_2px_3px_rgba(255,255,255,0.4)] hover:brightness-110 ${
            menuOpen ? "brightness-90" : ""
          }`}
        >
          VINS_OS
        </button>
        <div className="flex-1 flex items-center gap-2 overflow-x-auto">
          {windows.map((w) => (
            <button
              key={w.id}
              onClick={() => focusWindow(w.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs border ${
                w.minimized
                  ? "bg-[#4a86ec] border-[#2a5fcf] text-white/80"
                  : "bg-[#1b4fb8] border-[#123d94] text-white shadow-[inset_0_2px_4px_rgba(0,0,40,0.4)]"
              } hover:brightness-110`}
            >
              <AppIcon id={w.appId} className="w-3.5 h-3.5" />
              {APP_META[w.appId].label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-white text-xs h-full px-3 rounded-md bg-[#2b79e8]/70 border border-[#123d94]/40">
          <span className={`w-2 h-2 rounded-full ${riskColor}`} title="風險值" />
          <span>{time}</span>
        </div>
      </div>
    </>
  );
}
