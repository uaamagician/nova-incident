"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";

export default function AssistantApp() {
  const risk = useDesktopStore((s) => s.game.risk);
  const [msgs, setMsgs] = useState<{ from: "me" | "ai"; text: string }[]>([
    { from: "ai", text: "你好,我是這台電腦內建的助手。有什麼想問的嗎?" },
  ]);
  const [input, setInput] = useState("");

  function send() {
    if (!input.trim()) return;
    const mine = { from: "me" as const, text: input };
    let reply =
      "這個我還在學習中,之後故事內容補上後,我會回答得更具體。";
    if (risk >= 70) {
      reply = "你最近的行為風險很高,我必須提醒你:這樣下去可能會有嚴重後果。";
    } else if (risk >= 35) {
      reply = "提醒一下,你做的事情已經有點踩線了,要小心。";
    }
    setMsgs((m) => [...m, mine, { from: "ai", text: reply }]);
    setInput("");
  }

  return (
    <div className="flex flex-col h-full text-sm">
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {msgs.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] px-3 py-2 rounded-lg ${
              m.from === "ai"
                ? "bg-[#2d323f] self-start"
                : "bg-sky-700/60 ml-auto"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>
      <div className="flex gap-2 p-2 border-t border-[#2a2e38]">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          className="flex-1 bg-[#20232c] border border-[#3a3f4b] rounded px-2 py-1 text-xs outline-none"
          placeholder="輸入訊息..."
        />
        <button
          onClick={send}
          className="px-3 py-1 text-xs rounded bg-[#2d323f] border border-[#3a3f4b]"
        >
          送出
        </button>
      </div>
    </div>
  );
}
