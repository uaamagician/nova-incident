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
    <div className="flex flex-col h-full text-xs bg-[#f3f7ff] text-[#1d2b4d]">
      <div className="m-3 rounded-2xl p-4 text-white shadow-md bg-gradient-to-br from-[#6fb1ff] to-[#7a6ae0] flex flex-col items-center gap-1">
        <div className="text-[11px] opacity-90">目前餘額</div>
        <div className="text-3xl font-bold tabular-nums">{hide ? "NT$ ••••••" : `NT$ ${money.toLocaleString()}`}</div>
        <button
          onClick={() => setHide((v) => !v)}
          className="mt-1 px-3 py-0.5 rounded-full bg-white/25 hover:bg-white/35"
        >
          {hide ? "顯示金額" : "隱藏金額"}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        <div className="text-[#6b7ba0] mb-2 font-medium">交易紀錄</div>
        {sorted.length === 0 ? (
          <div className="text-[#8a97b8]">目前沒有任何交易。</div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {sorted.map((t, i) => {
              const open = openId === i;
              const neg = t.amount < 0;
              return (
                <div key={i} className="rounded-xl bg-white border border-[#e3ebfb] shadow-sm overflow-hidden">
                  <button
                    onClick={() => setOpenId(open ? null : i)}
                    className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#f3f7ff]"
                  >
                    <div>
                      <div className="font-medium">{t.label}</div>
                      <div className="text-[#8a97b8]">{new Date(t.at).toLocaleString("zh-TW", { hour12: false })}</div>
                    </div>
                    <div className={`shrink-0 pl-2 font-bold ${neg ? "text-[#d6453a]" : "text-[#1f9a58]"}`}>
                      {neg ? "-" : "+"}NT${Math.abs(t.amount).toLocaleString()}
                    </div>
                  </button>
                  {open && (
                    <div className="px-3 pb-2.5 text-[#6b7ba0] leading-relaxed border-t border-[#eef2fb] pt-2">{t.detail}</div>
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
