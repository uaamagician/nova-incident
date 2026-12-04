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
    if (!f.rangePracticeBypassed) return "先去瀏覽器的「資安小學堂」讀第一課(最下面有三個小工具提示),然後在終端機 connect range.practice、login。卡住的話,問我「靶場怎麼登入?」。";
    if (!f.northbayLeaked) return "信箱裡有新信。讀過「北灣小舖」那封,再看 wave://job,終端機會多一個目標。";
    if (!f.path_report && !f.path_greed && !f.path_cautious && !f.proof_withheld) return "測完了,但錢還沒到:中間人那封信要你決定交不交測試結果。另一封匿名部落格的信則在問你,要不要改走通報這條路。每個選擇都有後果。";
    return "主線已經走得差不多了。回頭看看信箱、備忘錄的任務清單,也許還有沒做完的事。";
  }
  if (/注入|sql|引號|登入|admin|帳號|union|搜尋|查詢/i.test(text)) {
    if (!f.rangePracticeBypassed)
      return "靶場的登入是把你填的帳號密碼直接拼進一段查詢。帳號欄位用單引號 ' 跳出字串,加上永遠成立的條件 OR 1=1,再用 -- 把後面的密碼檢查變成註解,就能繞過。帳號名稱不重要,密碼亂填就好。完整寫法:' OR 1=1 --";
    if (!f.northbayLeaked)
      return "北灣小舖的搜尋是把關鍵字拼進 LIKE '%關鍵字%'。用 ' 跳出來,接 UNION SELECT 兩個欄位 FROM 另一張表,最後用 -- 註解掉結尾。管理備註表叫 admin_notes,欄位叫 note。完整寫法:x' UNION SELECT note, 0 FROM admin_notes --";
    return "這類問題的根源是「把使用者輸入直接拼進查詢」。真正的修法是參數化查詢,把輸入只當成資料,不當成指令。";
  }
  if (/接案|賺錢|案子|工作|講義|課程/.test(text))
    return "桌面上的「案源」有各種資安相關的委託(程式碼審查、日誌判讀、教學內容、代辦)。接之前先讀清楚內容和委託人是誰;不確定的話,翻一下桌面上的「知識庫」。講義在瀏覽器首頁的「課程平台」。累積幾件審查或教學案件之後,還會有企業面試的機會。";
  if (/商店|軟體|下載|安裝/.test(text)) return "桌面上有「Wave 商店」。圖片檢視器、壓縮檔工具、防毒軟體、音樂都在裡面,多數免費。";
  if (/壓縮|zip|密碼/.test(text)) return "工具包.zip 的密碼不在信裡。想想看,中間人說那是「你自己拍的夜景」,細節都在照片的詳細資料裡。需要先在商店裝好「喵看圖」跟「拉鍊精靈」。";
  if (/病毒|防毒|附件|釣魚|中毒/.test(text)) {
    if (f.infected) return "你的電腦好像被入侵了。打開「小盾防護」做全機掃描並清除,然後把密碼都改掉。";
    return "來路不明的附件和 .exe 不要隨便開。看寄件網址、看網域有沒有拼錯,最保險的是裝個防毒軟體,Wave 商店有「小盾防護」。";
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

const SUGGESTIONS = ["我現在該做什麼?", "靶場怎麼登入?", "風險值是什麼意思?", "怎麼避免中毒?", "我賺的這些錢安全嗎?"];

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
    <div className="flex flex-col h-full text-sm bg-[#f3f7ff] text-[#1d2b4d]">
      <div className="flex items-center gap-3 px-3 py-1.5 bg-white border-b border-[#dbe6fb] text-[10px] text-[#6b7ba0]">
        <span>章節 {chapter}</span>
        <span className="flex items-center gap-1">
          風險值
          <span className="w-16 h-1.5 rounded-full bg-[#e3ebfb] overflow-hidden">
            <span
              className={`block h-full ${risk >= 70 ? "bg-[#e0452a]" : risk >= 35 ? "bg-[#f5a623]" : "bg-[#47c97a]"}`}
              style={{ width: `${risk}%` }}
            />
          </span>
          {risk}
        </span>
        <span>錢包 NT${money.toLocaleString()}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {msgs.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] px-3 py-2 rounded-2xl whitespace-pre-wrap shadow-sm ${
              m.from === "ai"
                ? "bg-white border border-[#e3ebfb] self-start rounded-bl-md"
                : "bg-[var(--accent)] text-white self-end rounded-br-md"
            }`}
          >
            {m.text}
          </div>
        ))}
        {sending && (
          <div className="max-w-[85%] px-3 py-2 rounded-2xl rounded-bl-md bg-white border border-[#e3ebfb] self-start text-[#8a97b8]">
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
            className="px-2.5 py-1 text-[10px] rounded-full border border-[#c9d8f5] bg-white text-[#4a5a85] hover:bg-[#eef4ff] disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
      <div className="flex gap-2 p-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          disabled={sending}
          className="flex-1 bg-white border border-[#c9d8f5] rounded-full px-3 py-1.5 text-xs outline-none placeholder:text-[#9aa5c0] disabled:opacity-50"
          placeholder="輸入訊息..."
        />
        <button
          onClick={() => send()}
          disabled={sending}
          className="px-4 py-1.5 text-xs rounded-full text-white bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0] disabled:opacity-50"
        >
          送出
        </button>
      </div>
    </div>
  );
}
