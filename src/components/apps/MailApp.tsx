"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";

interface ReplyOption {
  id: string;
  label: string;
  flag: string;
  response: string;
}

interface Mail {
  id: string;
  from: string;
  subject: string;
  body: string;
  replyOptions?: ReplyOption[];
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
  {
    id: "m5",
    from: "中間人",
    subject: "北灣小舖",
    body: "部落格那邊把你的信轉給我了。\n\n有個小案子:一個賣二手家具、露營用品的小網站,委託人想知道搜尋功能安不安全,事成後轉帳,不囉嗦。對方只透過我聯絡,名字、身分都不重要,你也不用知道。\n\n在瀏覽器輸入 wave://job 看細節,想清楚再動手。",
    replyOptions: [
      {
        id: "accept",
        label: "好,我接。",
        flag: "m5_accept",
        response: "乾脆。東西都在 wave://job 寫好了,搞定跟我說一聲,錢馬上到。別留真實聯絡方式。",
      },
      {
        id: "hesitate",
        label: "讓我再想想。",
        flag: "m5_hesitate",
        response: "可以,不急。東西我先留著,想清楚再回我,機會不等人就是了。",
      },
    ],
  },
  {
    id: "m6",
    from: "陳柏宇(資安小組)",
    subject: "你最近是不是在忙別的",
    body: "報告的部分我跟敏慧先頂著了,但老實說你這兩週幾乎沒上線討論,助教已經問第二次了。\n\n不是要唸你,只是如果真的太忙,先說一聲,我們好調整分工。",
    replyOptions: [
      {
        id: "support",
        label: "抱歉,我今晚上線一起弄。",
        flag: "m6_support",
        response: "太好了,那我們等你,今晚十點開個會?",
      },
      {
        id: "distance",
        label: "這陣子真的沒空,先別算我。",
        flag: "m6_distance",
        response: "好......那我們這邊想辦法。你最近到底在忙什麼啊?",
      },
    ],
  },
  {
    id: "m7",
    from: "謝語彤",
    subject: "最近都約不到你",
    body: "欸,期中這麼忙喔?訊息都已讀不回,社團聚餐你也沒來。\n\n沒事就好,只是有點奇怪,你平常不會這樣。有空吃個飯吧。",
    replyOptions: [
      {
        id: "warm",
        label: "最近是有點忙,這週找時間約。",
        flag: "m7_warm",
        response: "好啊,等你喔。別把自己逼太緊,有事都可以講。",
      },
      {
        id: "distant",
        label: "最近比較忙,之後再說。",
        flag: "m7_distant",
        response: "喔......好,那你先忙。有空再聯絡。",
      },
    ],
  },
];

export default function MailApp() {
  const readMail = useDesktopStore((s) => s.game.readMail);
  const flags = useDesktopStore((s) => s.game.flags);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [openId, setOpenId] = useState<string | null>(null);

  function openMail(id: string) {
    setOpenId(id);
    if (!readMail.includes(id)) {
      patchGame({ readMail: [...readMail, id] });
    }
  }

  function chooseReply(mailId: string, option: ReplyOption) {
    const key = `reply_${mailId}_${option.id}`;
    if (flags[key]) return;
    patchGame({ flags: { ...flags, [key]: true } });
  }

  const current = MAILS.find((m) => m.id === openId);
  const chosenReply = current?.replyOptions?.find(
    (o) => flags[`reply_${current.id}_${o.id}`]
  );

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
            {current.replyOptions && (
              <div className="mt-4 border-t border-[#2a2e38] pt-3">
                {chosenReply ? (
                  <div className="flex flex-col gap-2">
                    <div className="self-end max-w-[80%] ml-auto bg-sky-700/50 rounded-lg px-3 py-2 text-xs">
                      {chosenReply.label}
                    </div>
                    <div className="self-start max-w-[80%] bg-[#2d323f] rounded-lg px-3 py-2 text-xs text-[#c3c7d1]">
                      {chosenReply.response}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <div className="text-[#9aa0b0] text-xs mb-1">回覆:</div>
                    {current.replyOptions.map((o) => (
                      <button
                        key={o.id}
                        onClick={() => chooseReply(current.id, o)}
                        className="text-left text-xs px-2.5 py-1.5 rounded border border-[#3a3f4b] hover:bg-white/5"
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="text-[#9aa0b0]">選一封信來看</div>
        )}
      </div>
    </div>
  );
}
