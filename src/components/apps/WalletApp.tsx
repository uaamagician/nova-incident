"use client";

import { useDesktopStore } from "@/lib/store";

export default function WalletApp() {
  const money = useDesktopStore((s) => s.game.money);
  return (
    <div className="p-6 flex flex-col items-center justify-center h-full gap-2">
      <div className="text-4xl">💰</div>
      <div className="text-2xl font-semibold">NT$ {money.toLocaleString()}</div>
      <div className="text-xs text-[#9aa0b0]">這些錢是怎麼來的,你自己心裡清楚。</div>
    </div>
  );
}
