"use client";

import { AnimatePresence } from "framer-motion";
import { useDesktopStore } from "@/lib/store";
import { useGameSave } from "@/lib/useGameSave";
import DesktopIcon from "./DesktopIcon";
import Window from "./Window";
import Taskbar from "./Taskbar";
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

export default function Desktop() {
  useGameSave();
  const windows = useDesktopStore((s) => s.windows);
  const unlockedApps = useDesktopStore((s) => s.game.unlockedApps);
  const loaded = useDesktopStore((s) => s.loaded);
  const openApp = useDesktopStore((s) => s.openApp);

  const icons = ALL_ICON_ORDER.filter((id) => unlockedApps.includes(id));

  if (!loaded) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-[#0c0d12] text-[#9aa0b0] text-sm">
        載入中...
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-[#1a2238] via-[#121622] to-[#0c0d12] select-none">
      <div className="absolute top-4 left-4 flex flex-col gap-2">
        {icons.map((id) => (
          <DesktopIcon key={id} appId={id} onOpen={openApp} />
        ))}
      </div>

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
