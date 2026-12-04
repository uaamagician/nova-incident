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

function fallbackReply(text: string, g: { risk: number; money: number; flags: Record<string, boolean> }) {
  const f = g.flags;
  if (/做什麼|怎麼辦|下一步|卡住|提示/.test(text)) {
    if (!f.rangePracticeBypassed) return "先去瀏覽器的「資安小學堂」讀第一課,然後在終端機 connect range.practice。登入欄位也許有你沒想過的寫法。";
    if (!f.northbayLeaked) return "信箱裡有新信。讀過「北灣小舖」那封,再看 wave://job,終端機會多一個目標。";
    if (!f.path_report && !f.path_greed && !f.path_cautious) return "你現在有選擇:回覆信箱裡的幾封信,決定接下來的方向。每個選擇都有後果。";
    return "主線已經走得差不多了。回頭看看信箱、備忘錄的任務清單,也許還有沒做完的事。";
  }
  if (/風險|risk/.test(text)) {
    return `風險值代表你被注意到的程度。現在是 ${g.risk}。它會因為某些行動升高,也會因為負責任的選擇、好好維持生活而下降。`;
  }
  if (/錢|安全|賺|轉帳/.test(text)) {
    if (g.money === 0) return "你目前沒有任何收入。這不一定是壞事。";
    if (f.path_report) return "你拿到的錢裡,有一部分來自負責任的通報,那是乾淨的。其他的我就不評論了。";
    return `你的錢包有 NT$${g.money.toLocaleString()}。這些錢來自匿名轉帳,沒有任何一筆可以對外說明來源。`;
  }
  if (/報告|學業|助教|作業/.test(text)) return "把你實際做過的實驗寫進報告,是最好的素材。但別寫任何真實網站的名字。";
  if (/朋友|語彤|人際/.test(text)) return "語彤其實一直在觀察你。有些話,說出來並不會讓你變弱。";
  if (/法律|違法|警察|被抓/.test(text)) return "在遊戲裡,所有的測試都只作用在虛構的沙盒。但現實中,未經授權測試別人的系統是違法的,請務必遵守。";
  if (g.risk >= 70) return "你最近的行為風險很高,我必須提醒你:這樣下去可能會有嚴重後果。";
  if (g.risk >= 35) return "提醒一下,你做的事情已經有點踩線了,要小心。";
  return "這個我還在學習中。你可以問我「現在該做什麼」「風險值是什麼」「我的錢安全嗎」。";
}

const SUGGESTIONS = ["我現在該做什麼?", "風險值是什麼意思?", "我賺的這些錢安全嗎?"];

export default function AssistantApp() {
  const risk = useDesktopStore((s) => s.game.risk);
  const chapter = useDesktopStore((s) => s.game.chapter);
  const money = useDesktopStore((s) => s.game.money);
  const flags = useDesktopStore((s) => s.game.flags);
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
      setMsgs((m) => [...m, { from: "ai", text: fallbackReply(text, { risk, money, flags }) }]);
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
