"use client";

import { useDesktopStore } from "@/lib/store";

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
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
    <div className="absolute top-5 right-5 w-52 rounded-xl border border-white/10 bg-[#12151c]/70 backdrop-blur-md p-3.5 font-mono text-[11px] text-[#9aa0b0] shadow-xl select-none">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[#3ddc97] tracking-widest">SYSTEM</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 vins-pulse" />
          online
        </span>
      </div>
      <div className="space-y-2.5">
        <div>
          <div className="flex justify-between mb-1">
            <span>風險值</span>
            <span className="text-[#d8dbe6]">{risk} · {riskLabel}</span>
          </div>
          <Bar value={risk} color={riskColor} />
        </div>
        <div className="flex justify-between">
          <span>錢包</span>
          <span className="text-[#d8dbe6] tabular-nums">NT${money.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span>章節</span>
          <span className="text-[#d8dbe6]">{chapter}</span>
        </div>
        <div className="flex justify-between">
          <span>里程碑</span>
          <span className="text-[#d8dbe6]">{done} / 4</span>
        </div>
      </div>
    </div>
  );
}
