"use client";

import { AppId, APP_META } from "@/lib/types";

export default function DesktopIcon({
  appId,
  onOpen,
}: {
  appId: AppId;
  onOpen: (id: AppId) => void;
}) {
  const meta = APP_META[appId];
  return (
    <button
      onDoubleClick={() => onOpen(appId)}
      className="flex flex-col items-center gap-1 w-20 p-2 rounded hover:bg-white/10 focus:bg-white/15 outline-none"
    >
      <span className="text-3xl leading-none">{meta.icon}</span>
      <span className="text-xs text-white drop-shadow text-center">{meta.label}</span>
    </button>
  );
}
