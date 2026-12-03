"use client";

import { useState } from "react";

const PAGES: Record<string, { title: string; body: string }> = {
  "wave://home": {
    title: "Wave 搜尋",
    body: "輸入網址列的頁面名稱來瀏覽。試試看 wave://blog",
  },
  "wave://blog": {
    title: "資安小學堂",
    body:
      "第一篇:什麼是輸入驗證?\n\n很多網站的登入頁面,會把你填的帳號密碼直接拼進資料庫查詢的指令裡。如果沒有做好檢查,填入的內容本身就可能改變這個指令原本的意思。這一系列會從練習靶場開始,帶你理解這件事。",
  },
};

export default function BrowserApp() {
  const [url, setUrl] = useState("wave://home");
  const [input, setInput] = useState("wave://home");
  const page = PAGES[url];

  return (
    <div className="flex flex-col h-full text-sm">
      <div className="flex items-center gap-2 p-2 border-b border-[#2a2e38]">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && setUrl(input)}
          className="flex-1 bg-[#20232c] border border-[#3a3f4b] rounded px-2 py-1 text-xs outline-none"
        />
        <button
          onClick={() => setUrl(input)}
          className="px-2 py-1 text-xs rounded bg-[#2d323f] border border-[#3a3f4b]"
        >
          前往
        </button>
      </div>
      <div className="flex-1 p-4 overflow-auto">
        {page ? (
          <>
            <div className="font-medium mb-2">{page.title}</div>
            <p className="whitespace-pre-wrap leading-relaxed">{page.body}</p>
          </>
        ) : (
          <div className="text-[#9aa0b0]">找不到這個頁面</div>
        )}
      </div>
    </div>
  );
}
