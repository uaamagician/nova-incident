"use client";

import { useRef, useState } from "react";

const PAGES: Record<string, { title: string; body: string; links?: { label: string; url: string }[] }> = {
  "wave://home": {
    title: "Wave 搜尋",
    body: "輸入網址列的頁面名稱來瀏覽。試試看 wave://blog",
    links: [{ label: "資安小學堂(部落格)", url: "wave://blog" }],
  },
  "wave://blog": {
    title: "資安小學堂",
    body: "一個不定期更新的教學部落格,作者自稱「過來人」。目前有三篇文章。",
    links: [
      { label: "第一課:輸入驗證是什麼?", url: "wave://blog/post1" },
      { label: "第二課:自己動手,別只是看", url: "wave://blog/post2" },
      { label: "第三課:當查詢可以「多問一句」", url: "wave://blog/post3" },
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
                {page.links.map((l) => (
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
