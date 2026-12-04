"use client";

import { useDesktopStore } from "@/lib/store";

export default function TrashApp() {
  const trashItems = useDesktopStore((s) => s.game.trashItems);
  const patchGame = useDesktopStore((s) => s.patchGame);

  function restore(name: string) {
    patchGame({ trashItems: trashItems.filter((f) => f !== name) });
  }

  return (
    <div className="flex flex-col h-full text-xs">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2e38]">
        <span className="text-[#9aa0b0]">{trashItems.length} 個項目</span>
        <button
          onClick={() => patchGame({ trashItems: [] })}
          disabled={trashItems.length === 0}
          className="px-2 py-0.5 rounded border border-[#3a3f4b] text-[#9aa0b0] hover:bg-white/5 disabled:opacity-40"
        >
          全部還原
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {trashItems.length === 0 ? (
          <div className="text-[#9aa0b0]">垃圾桶是空的</div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {trashItems.map((f) => (
              <div
                key={f}
                className="flex items-center justify-between rounded border border-[#2a2e38] px-2.5 py-2"
              >
                <span className="break-all">{f}</span>
                <button
                  onClick={() => restore(f)}
                  className="shrink-0 ml-2 px-2 py-0.5 rounded border border-[#3a3f4b] text-[#9aa0b0] hover:bg-white/5"
                >
                  還原
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
