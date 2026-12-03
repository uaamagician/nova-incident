"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";

export default function WalletApp() {
  const money = useDesktopStore((s) => s.game.money);
  const transactions = useDesktopStore((s) => s.game.transactions);
  const [openId, setOpenId] = useState<number | null>(null);
  const [hide, setHide] = useState(false);

  const sorted = [...transactions].sort((a, b) => b.at - a.at);

  return (
    <div className="flex flex-col h-full text-xs">
      <div className="p-4 flex flex-col items-center gap-1 border-b border-[#2a2e38]">
        <div className="text-3xl">💰</div>
        <div className="text-2xl font-semibold tabular-nums">
          {hide ? "NT$ ••••••" : `NT$ ${money.toLocaleString()}`}
        </div>
        <button
          onClick={() => setHide((v) => !v)}
          className="mt-1 px-2 py-0.5 rounded border border-[#3a3f4b] text-[#9aa0b0] hover:bg-white/5"
        >
          {hide ? "顯示金額" : "隱藏金額"}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <div className="text-[#9aa0b0] mb-2">交易紀錄</div>
        {sorted.length === 0 ? (
          <div className="text-[#9aa0b0]">目前沒有任何交易。</div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {sorted.map((t, i) => {
              const open = openId === i;
              return (
                <div key={i} className="rounded border border-[#2a2e38] overflow-hidden">
                  <button
                    onClick={() => setOpenId(open ? null : i)}
                    className="w-full flex items-center justify-between px-2.5 py-2 text-left hover:bg-white/5"
                  >
                    <div>
                      <div>{t.label}</div>
                      <div className="text-[#6b7180]">
                        {new Date(t.at).toLocaleString("zh-TW", { hour12: false })}
                      </div>
                    </div>
                    <div className="text-emerald-400 shrink-0 pl-2">+NT${t.amount.toLocaleString()}</div>
                  </button>
                  {open && (
                    <div className="px-2.5 pb-2.5 text-[#9aa0b0] leading-relaxed border-t border-[#2a2e38] pt-2">
                      {t.detail}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
