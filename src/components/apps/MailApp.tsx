"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";

interface Mail {
  id: string;
  from: string;
  subject: string;
  body: string;
}

const MAILS: Mail[] = [
  {
    id: "m1",
    from: "系統通知",
    subject: "歡迎使用 VINS_OS",
    body: "這是你的新電腦。桌面上的應用程式隨著故事進度會慢慢增加,現在先熟悉一下環境吧。",
  },
  {
    id: "m2",
    from: "匿名部落格",
    subject: "你是不是對網站安全很好奇?",
    body: "我在 Wave 瀏覽器上寫了一系列教學,從基本概念開始講。有興趣的話,打開瀏覽器找找看。",
  },
  {
    id: "m3",
    from: "資訊安全概論 - 助教",
    subject: "期中小組報告:下週五繳交",
    body: "提醒大家,期中小組報告(主題:常見網站漏洞分類)下週五晚上十二點前上傳到課程平台。目前看繳交狀況,你的小組還沒有人上傳。",
  },
  {
    id: "m4",
    from: "匿名部落格",
    subject: "靶場玩得怎麼樣?",
    body: "看你在靶場上摸出一點東西了。\n\n老實說,這系列文章我寫到這裡,通常會收到兩種讀者的信:一種問我能不能多寫幾篇,\n另一種問我「這個東西能不能拿來做點什麼」。\n\n我不會主動建議你做什麼,但如果你是後者——信箱回我就好,我認識一些人。",
  },
];

export default function MailApp() {
  const readMail = useDesktopStore((s) => s.game.readMail);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [openId, setOpenId] = useState<string | null>(null);

  function openMail(id: string) {
    setOpenId(id);
    if (!readMail.includes(id)) {
      patchGame({ readMail: [...readMail, id] });
    }
  }

  const current = MAILS.find((m) => m.id === openId);

  return (
    <div className="flex h-full text-sm">
      <div className="w-40 border-r border-[#2a2e38] overflow-y-auto">
        {MAILS.map((m) => (
          <button
            key={m.id}
            onClick={() => openMail(m.id)}
            className={`block w-full text-left px-3 py-2 border-b border-[#2a2e38] ${
              openId === m.id ? "bg-[#2d323f]" : ""
            }`}
          >
            <div className="truncate">{m.subject}</div>
            {!readMail.includes(m.id) && (
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-sky-400 mt-1" />
            )}
          </button>
        ))}
      </div>
      <div className="flex-1 p-4">
        {current ? (
          <>
            <div className="text-xs text-[#9aa0b0] mb-1">來自:{current.from}</div>
            <div className="font-medium mb-3">{current.subject}</div>
            <p className="leading-relaxed whitespace-pre-wrap">{current.body}</p>
          </>
        ) : (
          <div className="text-[#9aa0b0]">選一封信來看</div>
        )}
      </div>
    </div>
  );
}
