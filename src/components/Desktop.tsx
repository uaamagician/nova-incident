"use client";

import { AnimatePresence } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { useGameSave } from "@/lib/useGameSave";
import DesktopIcon from "./DesktopIcon";
import Window from "./Window";
import Taskbar from "./Taskbar";
import DesktopWidget from "./DesktopWidget";
import AppRenderer from "./AppRenderer";
import { AppId } from "@/lib/types";

const ALL_ICON_ORDER: AppId[] = [
  "mail",
  "browser",
  "notes",
  "terminal",
  "assistant",
  "folder",
  "trash",
  "wallet",
];

// These never needed a story trigger — always show them regardless of what
// an older save's unlockedApps array happened to contain at the time.
const ALWAYS_UNLOCKED: AppId[] = ["mail", "browser", "terminal", "assistant", "notes", "folder", "trash"];

const ICON_GRID_X = 24;
const ICON_GRID_Y = 24;
const ICON_GRID_STEP_Y = 92;

function defaultIconPos(index: number) {
  return { x: ICON_GRID_X, y: ICON_GRID_Y + index * ICON_GRID_STEP_Y };
}

export default function Desktop() {
  useGameSave();
  const windows = useDesktopStore((s) => s.windows);
  const unlockedApps = useDesktopStore((s) => s.game.unlockedApps);
  const loaded = useDesktopStore((s) => s.loaded);
  const openApp = useDesktopStore((s) => s.openApp);
  const iconPositions = useDesktopStore((s) => s.iconPositions);
  const moveIcon = useDesktopStore((s) => s.moveIcon);

  const icons = ALL_ICON_ORDER.filter(
    (id) => ALWAYS_UNLOCKED.includes(id) || unlockedApps.includes(id)
  );

  if (!loaded) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-[#0c0d12] text-[#9aa0b0] text-sm font-mono">
        載入中...
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0a0b10]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 15% 0%, rgba(61,220,151,0.13), transparent 50%), radial-gradient(ellipse at 95% 100%, rgba(90,110,255,0.16), transparent 55%), radial-gradient(ellipse at 50% 120%, rgba(160,80,255,0.10), transparent 60%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 78%)",
        }}
      />
      <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center">
        <span className="text-[18vw] font-mono font-bold text-white/[0.03] tracking-tight">
          VINS_OS
        </span>
      </div>
      <DesktopWidget />

      {icons.map((id, i) => {
        const pos = iconPositions[id] ?? defaultIconPos(i);
        return (
          <DesktopIcon
            key={id}
            appId={id}
            x={pos.x}
            y={pos.y}
            onOpen={openApp}
            onMove={moveIcon}
          />
        );
      })}

      <AnimatePresence>
        {windows.map((w) => (
          <Window key={w.id} win={w}>
            <AppRenderer appId={w.appId} />
          </Window>
        ))}
      </AnimatePresence>

      <Taskbar />
    </div>
  );
}
