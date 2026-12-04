"use client";

import { AnimatePresence } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { useGameSave } from "@/lib/useGameSave";
import DesktopIcon from "./DesktopIcon";
import Window from "./Window";
import Taskbar from "./Taskbar";
import ToastHost from "./ToastHost";
import StatusIsland from "./StatusIsland";
import Wallpaper from "./Wallpaper";
import { THEMES } from "@/lib/prefs";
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
  "settings",
  "store",
  "gigs",
  "viewer",
  "archive",
  "antivirus",
  "music",
];

// These never needed a story trigger — always show them regardless of what
// an older save's unlockedApps array happened to contain at the time.
const ALWAYS_UNLOCKED: AppId[] = ["mail", "browser", "terminal", "assistant", "notes", "folder", "trash", "settings", "store", "gigs"];

const ICON_GRID_X = 24;
const ICON_GRID_Y = 24;
const ICON_GRID_STEP_Y = 112;
const ICON_GRID_STEP_X = 116;
const TASKBAR_H = 44;

function defaultIconPos(index: number) {
  const viewH = typeof window === "undefined" ? 700 : window.innerHeight;
  const perColumn = Math.max(1, Math.floor((viewH - TASKBAR_H - ICON_GRID_Y) / ICON_GRID_STEP_Y));
  const col = Math.floor(index / perColumn);
  const row = index % perColumn;
  return { x: ICON_GRID_X + col * ICON_GRID_STEP_X, y: ICON_GRID_Y + row * ICON_GRID_STEP_Y };
}

export default function Desktop() {
  useGameSave();
  const windows = useDesktopStore((s) => s.windows);
  const unlockedApps = useDesktopStore((s) => s.game.unlockedApps);
  const loaded = useDesktopStore((s) => s.loaded);
  const openApp = useDesktopStore((s) => s.openApp);
  const iconPositions = useDesktopStore((s) => s.iconPositions);
  const moveIcon = useDesktopStore((s) => s.moveIcon);
  const prefs = useDesktopStore((s) => s.prefs);

  const icons = ALL_ICON_ORDER.filter(
    (id) => ALWAYS_UNLOCKED.includes(id) || unlockedApps.includes(id)
  );

  if (!loaded) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-[#74b9f5] text-white text-sm">
        載入中...
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-screen overflow-hidden bg-[#74b9f5]"
      style={THEMES[prefs.theme].vars as React.CSSProperties}
    >
      <Wallpaper kind={prefs.wallpaper} custom={prefs.customWallpaper} />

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
      <StatusIsland />
      <ToastHost />
    </div>
  );
}
