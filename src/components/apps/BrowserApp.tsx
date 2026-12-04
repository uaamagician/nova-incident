"use client";

import { useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";

interface PageLink {
  label: string;
  url: string;
  flag?: string;
}

const PAGES: Record<string, { title: string; body: string; links?: PageLink[] }> = {
  "wave://home": {
    title: "Wave 搜尋",
    body: "輸入網址列的頁面名稱來瀏覽,或從下面的書籤開始。",
    links: [
      { label: "資安小學堂(部落格)", url: "wave://blog" },
      { label: "校園公布欄", url: "wave://campus" },
      { label: "學生論壇「夜貓子」", url: "wave://forum" },
      { label: "資安新聞週報", url: "wave://news" },
    ],
  },
  "wave://campus": {
    title: "校園公布欄",
    body: `【資訊中心】本學期資訊安全週活動預告:下個月第二週,歡迎各系同學參加「負責任的漏洞通報」工作坊。

【學務處】提醒同學:使用校內網路進行任何未經授權的測試,依校規屬於違規行為。若有課程實作需求,請洽授課老師取得授權環境。

【圖書館】期中考週延長開放至凌晨一點,自習區需刷學生證入場。

【學生會】社團聚餐報名倒數三天,吃火鍋 vs. 吃燒肉,投票請見論壇。`,
    links: [{ label: "返回首頁", url: "wave://home" }],
  },
  "wave://forum": {
    title: "學生論壇「夜貓子」",
    body: `[熱門] 有人覺得資安概論的報告很難寫嗎?(32 則回覆)
  > 「我們組只有兩個人在動,另一個失蹤兩週了。」
  > 「先寫自己熟的部分,別拖。」

[熱門] 聽說宿舍網路最近被查?(18 則回覆)
  > 「資訊中心好像有發通知,但沒講到底是誰。」
  > 「別亂猜,說不定只是例行巡檢。」

[閒聊] 圖書館三樓的插座到底誰佔著不放
[閒聊] 期中考後有沒有人要一起去吃飯

——論壇的氣氛很日常。你有一種感覺:這裡的每個人都以為,自己的生活跟你的不一樣。`,
    links: [{ label: "返回首頁", url: "wave://home" }],
  },
  "wave://news": {
    title: "資安新聞週報",
    body: `【本週觀察】許多小型網站因為沒有檢查使用者輸入,導致資料庫被「多問一句」而洩漏資料。專家提醒:開發者應該使用參數化查詢,而不是把使用者輸入直接拼進指令裡。

【案例分享】某社群平台曾因為搜尋功能沒有妥善處理輸入,而讓管理用資料表的內容被讀出。事後平台公開道歉,並提供受影響使用者協助。

【延伸閱讀】「發現漏洞之後該怎麼辦?」——越來越多企業設有漏洞通報管道,甚至提供獎勵金,鼓勵白帽研究者負責任地通報。

本週觀察到的共同點:被修好的洞,幾乎都是有人願意寫那封「通知信」。`,
    links: [{ label: "返回首頁", url: "wave://home" }],
  },
  "wave://blog/post4": {
    title: "第四課:發現漏洞之後",
    body: `前面三課都在教你怎麼「看出問題」。這一課要講的是,看出問題之後呢?

有三種人:
一種人把它拿去換錢,覺得這是自己的本事;
一種人什麼都不做,假裝沒看到;
還有一種人,寫一封信給網站的主人。

一封好的通報信大概長這樣:
  1. 說明你在哪裡發現了什麼(不用寫攻擊字串)
  2. 說明它可能造成什麼影響
  3. 建議可以怎麼修
  4. 不要附上任何真實使用者的資料

這種事沒有人會鼓掌。但這是這個行業裡,唯一值得驕傲的作法。

——過來人`,
    links: [{ label: "回到部落格首頁", url: "wave://blog" }],
  },
  "wave://blog": {
    title: "資安小學堂",
    body: "一個不定期更新的教學部落格,作者自稱「過來人」。目前有三篇文章,偶爾會有新的。",
    links: [
      { label: "第一課:輸入驗證是什麼?", url: "wave://blog/post1" },
      { label: "第二課:自己動手,別只是看", url: "wave://blog/post2" },
      { label: "第三課:當查詢可以「多問一句」", url: "wave://blog/post3" },
      { label: "第四課:發現漏洞之後", url: "wave://blog/post4", flag: "northbayLeaked" },
    ],
  },
  "wave://blog/post1": {
    title: "第一課:輸入驗證是什麼?",
    body: `很多系統的登入頁面,背後其實是把你填的帳號密碼,直接拼成一段查詢指令丟給資料庫。
如果網站沒有好好檢查輸入的內容,你填入的文字本身,就有可能改變這段指令原本的意思——
而不只是「填錯密碼」那麼單純。

這聽起來有點抽象,用講的很難懂,所以我另外架了一個練習用的靶場,把一個刻意沒做好檢查的
登入頁面搬進去,讓你自己摸摸看。它只存在在這裡,跟任何真實網站都無關。

在終端機輸入:
  connect range.practice
連上之後,試著用 login 指令,自己摸索看看——不用照抄任何東西,多試幾次。

給一點方向:查詢指令通常長這樣——「帳號是 A 而且密碼是 B」。如果你填的內容裡剛好帶了
資料庫看得懂的符號(例如單引號),這句話的結構就可能被你改寫,甚至變成一句
「不管後面寫什麼都成立」的話。密碼就不一定要猜對了。多試幾種帳號欄位的寫法看看。`,
    links: [{ label: "下一課:自己動手,別只是看", url: "wave://blog/post2" }],
  },
  "wave://blog/post2": {
    title: "第二課:自己動手,別只是看",
    body: `如果你剛剛在靶場裡試出一點東西了——先別急著往下讀,回去終端機裡再多試幾種輸入。
觀察它什麼時候「登入成功」、什麼時候不會,比我在這裡講解法更有用。

這系列文章之後會聊到:為什麼這種問題在真實世界造成過不少資料外洩事件、
網站開發者該怎麼修、還有……一些你可能會感興趣的「額外用途」。
下一篇什麼時候寫,看留言區的反應。`,
    links: [{ label: "下一課:當查詢可以「多問一句」", url: "wave://blog/post3" }],
  },
  "wave://blog/post3": {
    title: "第三課:當查詢可以「多問一句」",
    body: `上一課的重點是「讓判斷式變得永遠成立」。這一課講另一種更有意思的玩法:
如果一個查詢只負責回答一件事(例如「符合關鍵字的商品」),但你可以在後面
多接一句「順便也把另一張表的資料當作結果回傳」,只要兩句問的欄位數量和型別對得上,
資料庫通常不會有意見。

這招的專有名詞你自己查得到,我在這裡不多寫——查了就知道,這系列文章從頭到尾
沒有一篇是把「指令」直接打給你抄的,因為那沒意義,你不會真的學到東西。

如果你已經覺得練習靶場有點無聊了……看一下信箱,可能有東西適合你。`,
  },
  "wave://job": {
    title: "北灣小舖",
    body: `一個賣二手家具、露營用品的小型購物網站。首頁只有商品搜尋功能,看起來是外包給
不知名工作室隨便做的,連 https 都沒配好。

委託內容很簡單:「幫忙測試一下這個網站的搜尋功能安不安全」,事成後轉帳。
對方只透過部落格的中間人聯絡,沒有留下真實姓名。

在終端機輸入:
  connect northbay.biz
連上之後用 search <關鍵字> 試試看——用法跟練習靶場不一樣,這次要找的不是登入頁。`,
  },
};

const HOME = "wave://home";

let tabSeq = 1;
function makeTab() {
  return { id: `tab-${tabSeq++}`, history: [HOME], index: 0 };
}

interface Tab {
  id: string;
  history: string[];
  index: number;
}

export default function BrowserApp() {
  const flags = useDesktopStore((s) => s.game.flags);
  const [tabs, setTabs] = useState<Tab[]>([makeTab()]);
  const [activeId, setActiveId] = useState(tabs[0].id);
  const addressRef = useRef<HTMLInputElement>(null);

  const active = tabs.find((t) => t.id === activeId)!;
  const url = active.history[active.index];
  const page = PAGES[url];

  function goFromAddressBar() {
    go(addressRef.current?.value ?? "");
  }

  function go(target: string) {
    setTabs((ts) =>
      ts.map((t) => {
        if (t.id !== activeId) return t;
        const truncated = t.history.slice(0, t.index + 1);
        return { ...t, history: [...truncated, target], index: truncated.length };
      })
    );
  }

  function back() {
    setTabs((ts) =>
      ts.map((t) => (t.id === activeId && t.index > 0 ? { ...t, index: t.index - 1 } : t))
    );
  }

  function forward() {
    setTabs((ts) =>
      ts.map((t) =>
        t.id === activeId && t.index < t.history.length - 1 ? { ...t, index: t.index + 1 } : t
      )
    );
  }

  function addTab() {
    const t = makeTab();
    setTabs((ts) => [...ts, t]);
    setActiveId(t.id);
  }

  function closeTab(id: string) {
    setTabs((ts) => {
      const rest = ts.filter((t) => t.id !== id);
      if (rest.length === 0) {
        const fresh = makeTab();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) setActiveId(rest[rest.length - 1].id);
      return rest;
    });
  }

  function tabTitle(t: Tab) {
    const u = t.history[t.index];
    return PAGES[u]?.title ?? u;
  }

  return (
    <div className="flex flex-col h-full text-sm bg-[#1a1c24]">
      <div className="flex items-end gap-0.5 px-1.5 pt-1.5 bg-[#14161d]">
        {tabs.map((t) => (
          <div
            key={t.id}
            onClick={() => setActiveId(t.id)}
            className={`group flex items-center gap-1.5 max-w-[140px] px-2.5 py-1.5 rounded-t-md text-xs cursor-pointer ${
              t.id === activeId
                ? "bg-[#1a1c24] text-[#e6e8ef]"
                : "bg-[#1f2129] text-[#8a8f9e] hover:bg-[#23252e]"
            }`}
          >
            <span className="truncate">{tabTitle(t)}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeTab(t.id);
              }}
              className="opacity-0 group-hover:opacity-100 hover:text-red-400 shrink-0 leading-none"
            >
              ×
            </button>
          </div>
        ))}
        <button
          onClick={addTab}
          className="px-2 py-1 text-xs text-[#8a8f9e] hover:text-[#e6e8ef] hover:bg-[#23252e] rounded-t-md"
          title="新分頁"
        >
          +
        </button>
      </div>
      <div className="flex items-center gap-1.5 p-2 border-b border-[#2a2e38]">
        <button
          onClick={back}
          disabled={active.index === 0}
          className="w-6 h-6 flex items-center justify-center rounded text-[#9aa0b0] hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
          title="上一頁"
        >
          ←
        </button>
        <button
          onClick={forward}
          disabled={active.index === active.history.length - 1}
          className="w-6 h-6 flex items-center justify-center rounded text-[#9aa0b0] hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
          title="下一頁"
        >
          →
        </button>
        <div className="flex-1 flex items-center gap-1.5 bg-[#20232c] border border-[#3a3f4b] rounded-full px-3 py-1">
          <span className="text-[#6b7180] text-[10px]">🔒</span>
          <input
            key={`${active.id}-${url}`}
            ref={addressRef}
            defaultValue={url}
            onKeyDown={(e) => e.key === "Enter" && goFromAddressBar()}
            className="flex-1 bg-transparent text-xs outline-none font-mono"
          />
        </div>
        <button
          onClick={goFromAddressBar}
          className="px-2.5 py-1 text-xs rounded-full bg-[#2d323f] border border-[#3a3f4b] hover:bg-[#363c4a]"
        >
          前往
        </button>
      </div>
      <div className="flex-1 p-4 overflow-auto">
        {page ? (
          <>
            <div className="font-medium mb-2">{page.title}</div>
            <p className="whitespace-pre-wrap leading-relaxed text-[#c3c7d1]">{page.body}</p>
            {page.links && (
              <div className="mt-4 flex flex-col gap-1.5 border-t border-[#2a2e38] pt-3">
                {page.links.filter((l) => !l.flag || flags[l.flag]).map((l) => (
                  <button
                    key={l.url}
                    onClick={() => go(l.url)}
                    className="text-left text-sky-400 hover:underline text-xs"
                  >
                    → {l.label}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="text-[#9aa0b0]">找不到這個頁面</div>
        )}
      </div>
    </div>
  );
}
