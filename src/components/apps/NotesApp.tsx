"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";

interface Quest {
  label: string;
  done: boolean;
}

export default function NotesApp() {
  const notes = useDesktopStore((s) => s.game.notes);
  const readMail = useDesktopStore((s) => s.game.readMail);
  const flags = useDesktopStore((s) => s.game.flags);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [tab, setTab] = useState<"notes" | "quests">("quests");

  const quests: Quest[] = [
    { label: "打開瀏覽器,找到資安小學堂部落格", done: readMail.includes("m2") || flags.rangePracticeBypassed === true },
    { label: "在終端機 connect range.practice", done: flags.rangePracticeBypassed === true },
    { label: "想辦法繞過練習靶場的登入驗證", done: flags.rangePracticeBypassed === true },
    { label: "回覆部落格,看看「中間人」會不會聯絡你", done: readMail.includes("m5") },
    { label: "在瀏覽器查看 wave://job 的委託內容", done: flags.northbayLeaked === true },
    { label: "connect northbay.biz 並用 search 挖出不屬於商品列表的資料", done: flags.northbayLeaked === true },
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
