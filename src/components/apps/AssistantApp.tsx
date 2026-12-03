"use client";

import { useState } from "react";
import { httpsCallable } from "firebase/functions";
import { functions } from "@/lib/firebase";
import { useDesktopStore } from "@/lib/store";

type ChatMsg = { from: "me" | "ai"; text: string };

const assistantChat = httpsCallable<
  { message: string; history: { role: "user" | "model"; text: string }[]; chapter: number; risk: number },
  { reply: string; model: string }
>(functions, "assistantChat");

function fallbackReply(risk: number) {
  if (risk >= 70) return "你最近的行為風險很高,我必須提醒你:這樣下去可能會有嚴重後果。";
  if (risk >= 35) return "提醒一下,你做的事情已經有點踩線了,要小心。";
  return "這個我還在學習中,之後故事內容補上後,我會回答得更具體。";
}

const SUGGESTIONS = ["我現在該做什麼?", "風險值是什麼意思?", "我賺的這些錢安全嗎?"];

export default function AssistantApp() {
  const risk = useDesktopStore((s) => s.game.risk);
  const chapter = useDesktopStore((s) => s.game.chapter);
  const money = useDesktopStore((s) => s.game.money);
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    { from: "ai", text: "你好,我是這台電腦內建的助手。有什麼想問的嗎?" },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  async function send(text0?: string) {
    const text = (text0 ?? input).trim();
    if (!text || sending) return;
    setInput("");
    setSending(true);
    setMsgs((m) => [...m, { from: "me", text }]);

    const history = msgs.slice(-8).map((m) => ({
      role: (m.from === "ai" ? "model" : "user") as "user" | "model",
      text: m.text,
    }));

    try {
      const { data } = await assistantChat({ message: text, history, chapter, risk });
      setMsgs((m) => [...m, { from: "ai", text: data.reply }]);
    } catch (err) {
      console.error("assistantChat failed", err);
      setMsgs((m) => [...m, { from: "ai", text: fallbackReply(risk) }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col h-full text-sm">
      <div className="flex items-center gap-3 px-3 py-1.5 border-b border-[#2a2e38] text-[10px] text-[#9aa0b0]">
        <span>章節 {chapter}</span>
        <span className="flex items-center gap-1">
          風險值
          <span className="w-16 h-1 rounded-full bg-[#2a2e38] overflow-hidden">
            <span
              className={`block h-full ${risk >= 70 ? "bg-red-500" : risk >= 35 ? "bg-amber-400" : "bg-emerald-400"}`}
              style={{ width: `${risk}%` }}
            />
          </span>
          {risk}
        </span>
        <span>錢包 NT${money.toLocaleString()}</span>
      </div>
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
        {sending && (
          <div className="max-w-[85%] px-3 py-2 rounded-lg bg-[#2d323f] self-start text-[#9aa0ad]">
            ……
          </div>
        )}
      </div>
      <div className="flex gap-1.5 px-2 pt-2 flex-wrap">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            disabled={sending}
            className="px-2 py-1 text-[10px] rounded-full border border-[#3a3f4b] text-[#9aa0b0] hover:bg-white/5 disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
      <div className="flex gap-2 p-2 border-t border-[#2a2e38]">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          disabled={sending}
          className="flex-1 bg-[#20232c] border border-[#3a3f4b] rounded px-2 py-1 text-xs outline-none disabled:opacity-50"
          placeholder="輸入訊息..."
        />
        <button
          onClick={() => send()}
          disabled={sending}
          className="px-3 py-1 text-xs rounded bg-[#2d323f] border border-[#3a3f4b] disabled:opacity-50"
        >
          送出
        </button>
      </div>
    </div>
  );
}
