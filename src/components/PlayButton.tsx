"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { readAutosave } from "@/lib/saves";

const subscribe = () => () => {};

// 讀取瀏覽器裡的自動存檔:有進度就顯示「繼續遊戲」並附上摘要
function useProgress(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      const s = readAutosave();
      if (!s) return null;
      const g = s.game;
      const has = Object.keys(g.flags).length > 0 || g.readMail.length > 0 || g.chapter > 1;
      return has ? `第 ${g.chapter} 章 · NT$${g.money.toLocaleString()}` : null;
    },
    () => null
  );
}

export default function PlayButton() {
  const progress = useProgress();
  return (
    <div className="flex flex-col gap-2">
      <Link
        href="/play"
        className="px-5 py-2.5 rounded-sm bg-[#3ddc97] text-[#0b0d12] font-mono text-sm font-medium hover:bg-[#5de8ac] w-fit"
      >
        {progress ? "繼續遊戲" : "開始遊戲"}
      </Link>
      {progress && (
        <span className="font-mono text-[11px] text-[#5a5f6e]">
          {progress}　·　要重玩:進遊戲後 設定 → 存檔 → 開始新遊戲
        </span>
      )}
    </div>
  );
}
