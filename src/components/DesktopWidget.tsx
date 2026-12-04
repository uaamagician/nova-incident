"use client";

import { useDesktopStore } from "@/lib/store";

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-[#c9d8f5] overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export default function DesktopWidget() {
  const risk = useDesktopStore((s) => s.game.risk);
  const money = useDesktopStore((s) => s.game.money);
  const chapter = useDesktopStore((s) => s.game.chapter);
  const flags = useDesktopStore((s) => s.game.flags);

  const riskColor = risk >= 70 ? "bg-red-500" : risk >= 35 ? "bg-amber-400" : "bg-emerald-400";
  const riskLabel = risk >= 70 ? "危險" : risk >= 35 ? "警戒" : "安全";
  const done = ["rangePracticeBypassed", "northbayLeaked", "path_report", "path_greed"].filter((k) => flags[k]).length;

  return (
    <div className="absolute top-5 right-5 w-52 rounded-2xl border-[3px] border-white/90 bg-white/75 backdrop-blur-sm p-3.5 text-[11px] text-[#4a5b80] shadow-[0_8px_20px_rgba(0,40,110,0.3)] select-none">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[#2a8a3a] font-bold tracking-widest">SYSTEM</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 vins-pulse" />
          online
        </span>
      </div>
      <div className="space-y-2.5">
        <div>
          <div className="flex justify-between mb-1">
            <span>風險值</span>
            <span className="text-[#1d2b4d] font-medium">{risk} · {riskLabel}</span>
          </div>
          <Bar value={risk} color={riskColor} />
        </div>
        <div className="flex justify-between">
          <span>錢包</span>
          <span className="text-[#1d2b4d] font-medium tabular-nums">NT${money.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span>章節</span>
          <span className="text-[#1d2b4d] font-medium">{chapter}</span>
        </div>
        <div className="flex justify-between">
          <span>里程碑</span>
          <span className="text-[#1d2b4d] font-medium">{done} / 4</span>
        </div>
      </div>
    </div>
  );
}
