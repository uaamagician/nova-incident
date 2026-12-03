"use client";

import { useDesktopStore } from "@/lib/store";

export default function TrashApp() {
  const trashItems = useDesktopStore((s) => s.game.trashItems);
  const patchGame = useDesktopStore((s) => s.patchGame);

  function restore(name: string) {
    patchGame({ trashItems: trashItems.filter((f) => f !== name) });
  }

  return (
    <div className="p-3 text-xs">
      {trashItems.length === 0 ? (
        <div className="text-[#9aa0b0]">垃圾桶是空的</div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {trashItems.map((f) => (
            <button
              key={f}
              onDoubleClick={() => restore(f)}
              className="flex flex-col items-center gap-1 p-2 rounded hover:bg-white/10"
              title="雙擊還原"
            >
              <span className="text-2xl opacity-60">🗑️</span>
              <span className="text-center break-all">{f}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
