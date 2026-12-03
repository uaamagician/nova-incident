"use client";

import { useState } from "react";

const PAGES: Record<string, { title: string; body: string; links?: { label: string; url: string }[] }> = {
  "wave://home": {
    title: "Wave 搜尋",
    body: "輸入網址列的頁面名稱來瀏覽。試試看 wave://blog",
    links: [{ label: "資安小學堂(部落格)", url: "wave://blog" }],
  },
  "wave://blog": {
    title: "資安小學堂",
    body: "一個不定期更新的教學部落格,作者自稱「過來人」。目前有兩篇文章。",
    links: [
      { label: "第一課:輸入驗證是什麼?", url: "wave://blog/post1" },
      { label: "第二課:自己動手,別只是看", url: "wave://blog/post2" },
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
連上之後,試著用 login 指令,自己摸索看看——不用照抄任何東西,多試幾次,
你會自己發現某些輸入方式讓它的反應不太一樣。`,
    links: [{ label: "下一課:自己動手,別只是看", url: "wave://blog/post2" }],
  },
  "wave://blog/post2": {
    title: "第二課:自己動手,別只是看",
    body: `如果你剛剛在靶場裡試出一點東西了——先別急著往下讀,回去終端機裡再多試幾種輸入。
觀察它什麼時候「登入成功」、什麼時候不會,比我在這裡講解法更有用。

這系列文章之後會聊到:為什麼這種問題在真實世界造成過不少資料外洩事件、
網站開發者該怎麼修、還有……一些你可能會感興趣的「額外用途」。
下一篇什麼時候寫,看留言區的反應。`,
  },
};

export default function BrowserApp() {
  const [url, setUrl] = useState("wave://home");
  const [input, setInput] = useState("wave://home");
  const page = PAGES[url];

  function go(target: string) {
    setUrl(target);
    setInput(target);
  }

  return (
    <div className="flex flex-col h-full text-sm">
      <div className="flex items-center gap-2 p-2 border-b border-[#2a2e38]">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && go(input)}
          className="flex-1 bg-[#20232c] border border-[#3a3f4b] rounded px-2 py-1 text-xs outline-none font-mono"
        />
        <button
          onClick={() => go(input)}
          className="px-2 py-1 text-xs rounded bg-[#2d323f] border border-[#3a3f4b]"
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
