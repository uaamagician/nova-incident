"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { endingReached } from "@/lib/story";

interface Quest {
  label: string;
  done: boolean;
}

export default function NotesApp() {
  const notes = useDesktopStore((s) => s.game.notes);
  const flags = useDesktopStore((s) => s.game.flags);
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [tab, setTab] = useState<"notes" | "quests">("quests");
  const ending = endingReached(game);
  const f = (k: string) => flags[k] === true;

  const quests: Quest[] = [
    { label: "【主線】在終端機 connect range.practice 並繞過登入驗證", done: f("rangePracticeBypassed") },
    { label: "【主線】讀完中間人的信,連上 northbay.biz 完成委託", done: f("northbayLeaked") },
    { label: "【學業】回覆柏宇,決定要不要回到小組", done: f("group_ok") || f("group_cold") },
    { label: "【學業】回覆助教,決定報告怎麼交", done: f("report_written") || f("report_late") },
    { label: "【人際】回覆語彤,決定要不要敞開心房", done: f("friend_warm") || f("friend_distant") },
    { label: "【調查】處理校園資訊中心的異常流量通知", done: f("it_warned_heeded") || f("it_warned_ignored") },
    { label: "【道德】決定要不要通知北灣小舖的店長", done: f("path_report") || f("path_greed") || f("path_cautious") },
    { label: "【道德】走完一條結局路線(A / B / C)", done: ending !== null },
  ];

  return (
    <div className="flex flex-col h-full text-xs">
      <div className="flex border-b border-[#2a2e38]">
        <button
          onClick={() => setTab("quests")}
          className={`flex-1 py-1.5 ${tab === "quests" ? "bg-[#2d323f]" : "text-[#9aa0b0] hover:bg-white/5"}`}
        >
          任務清單
        </button>
        <button
          onClick={() => setTab("notes")}
          className={`flex-1 py-1.5 ${tab === "notes" ? "bg-[#2d323f]" : "text-[#9aa0b0] hover:bg-white/5"}`}
        >
          自由筆記
        </button>
      </div>
      {tab === "quests" ? (
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
          {quests.map((q, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className={q.done ? "text-emerald-400" : "text-[#5a5f6d]"}>{q.done ? "☑" : "☐"}</span>
              <span className={q.done ? "text-[#6b7180] line-through" : "text-[#c3c7d1]"}>{q.label}</span>
            </div>
          ))}
        </div>
      ) : (
        <textarea
          value={notes}
          onChange={(e) => patchGame({ notes: e.target.value })}
          placeholder="在這裡記下你的想法、線索、待辦..."
          className="flex-1 w-full p-3 bg-[#14161d] text-sm resize-none outline-none"
        />
      )}
    </div>
  );
}
