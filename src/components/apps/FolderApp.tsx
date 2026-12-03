"use client";

import { useDesktopStore } from "@/lib/store";

export default function FolderApp() {
  const trashItems = useDesktopStore((s) => s.game.trashItems);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const files = ["練習筆記.txt", "截圖.png"];

  function toTrash(name: string) {
    patchGame({ trashItems: [...trashItems, name] });
  }

  return (
    <div className="p-3 grid grid-cols-3 gap-3 text-xs">
      {files.map((f) => (
        <button
          key={f}
          onDoubleClick={() => toTrash(f)}
          className="flex flex-col items-center gap-1 p-2 rounded hover:bg-white/10"
          title="雙擊丟進垃圾桶"
        >
          <span className="text-2xl">📄</span>
          <span className="text-center break-all">{f}</span>
        </button>
      ))}
    </div>
  );
}
