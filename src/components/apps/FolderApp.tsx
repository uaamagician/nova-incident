"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import type { GameState } from "@/lib/types";

type Kind = "txt" | "doc" | "pdf" | "img" | "html";

interface FileItem {
  name: string;
  kind: Kind;
  folder: string;
  size: string;
  when?: (g: GameState) => boolean;
  content: (g: GameState) => string;
}

const KIND_STYLE: Record<Kind, { bg: string; label: string }> = {
  txt: { bg: "from-[#cfd8e6] to-[#8497b5]", label: "TXT" },
  doc: { bg: "from-[#8fd3ff] to-[#3f9bf0]", label: "DOC" },
  pdf: { bg: "from-[#ffb3a8] to-[#e0452a]", label: "PDF" },
  img: { bg: "from-[#c9f0d4] to-[#47c97a]", label: "IMG" },
  html: { bg: "from-[#ffe08a] to-[#f08a2e]", label: "WEB" },
};

const FILES: FileItem[] = [
  {
    name: "練習筆記.txt", kind: "txt", folder: "文件", size: "2 KB",
    content: (g) =>
      g.flags.rangePracticeBypassed
        ? "靶場帳號:admin / guest\n密碼猜不到,但帳號欄位可以動手腳——真的繞過去了。\n\n[自己的備註] 原來問題不在密碼,在於系統怎麼拼那句查詢。"
        : "靶場帳號:admin / guest\n密碼都猜不到,但帳號欄位好像有機會動手腳。再試試看。",
  },
  {
    name: "報告草稿.docx", kind: "doc", folder: "文件", size: "18 KB",
    content: (g) =>
      `《常見網站漏洞分類》期中報告(草稿)\n\n一、輸入驗證不足……${g.flags.report_written ? "(已完成,附上觀察與修補建議)" : ""}\n二、[待補]\n三、資料外洩案例……\n\n——這部分本來是我負責的。`,
  },
  {
    name: "課程大綱.pdf", kind: "pdf", folder: "文件", size: "240 KB",
    content: () =>
      "資訊安全概論 課程大綱\n\n第 1-3 週:資安基本概念與威脅模型\n第 4-6 週:網站常見漏洞(輸入驗證、權限控管)\n第 7 週:期中小組報告\n第 8-12 週:加密、身分驗證、事件應變\n第 13-15 週:負責任的漏洞通報與資安倫理\n\n注意:所有實作僅限課程授權環境。",
  },
  {
    name: "小組分工.txt", kind: "txt", folder: "文件", size: "1 KB",
    when: (g) => g.flags.group_ok === true,
    content: () => "報告分工\n- 柏宇:資料外洩案例\n- 敏慧:格式整理、簡報\n- 我:輸入驗證不足\n\n每週三晚上十點線上討論。",
  },
  {
    name: "通報信草稿.txt", kind: "txt", folder: "文件", size: "2 KB",
    when: (g) => g.flags.path_report === true,
    content: () =>
      "寄給:北灣小舖店長\n\n您好,我在使用貴站搜尋功能時發現:搜尋欄位對輸入處理不完整,可能讓不該公開的資料被讀出。\n\n建議:改用參數化查詢,並檢查輸入內容。\n\n本信不附任何真實客戶資料。如需更多說明,我很樂意協助。",
  },
  {
    name: "轉帳明細.txt", kind: "txt", folder: "文件", size: "1 KB",
    when: (g) => g.flags.northbayLeaked === true,
    content: (g) =>
      `北灣小舖 · 委託款 NT$3,000\n匯款方式:加密貨幣轉帳,無法追溯本名。\n${g.flags.took_second_job ? "票券轉售站 · 訂金 NT$4,500\n" : ""}\n你把這筆錢花在哪裡,跟這筆錢是怎麼來的,可能一樣重要。`,
  },
  {
    name: "日記.txt", kind: "txt", folder: "文件", size: "3 KB",
    content: (g) =>
      g.risk >= 55
        ? "最近睡得很少。每次關上螢幕,都覺得自己好像做了不該做的事。\n但那些數字一直在增加,我停不下來。"
        : g.risk >= 25
        ? "好像有點上癮了。能做到別人做不到的事,感覺不壞。\n只是看到語彤傳來的訊息,有點不知道該怎麼回。"
        : "這學期選了資安概論,老師說學這個要先學倫理。\n我還不太懂,但先把第一課讀完再說。",
  },
  {
    name: "截圖.png", kind: "img", folder: "圖片", size: "420 KB",
    content: () => "(終端機的截圖:一行行指令,最後一行寫著「登入成功」。)",
  },
  {
    name: "宿舍窗外.jpg", kind: "img", folder: "圖片", size: "1.2 MB",
    content: () => "(夜晚宿舍窗外的照片。對面大樓還亮著燈,不知道有沒有人跟你一樣沒睡。)",
  },
  {
    name: "社團合照.jpg", kind: "img", folder: "圖片", size: "2.4 MB",
    content: (g) =>
      g.flags.friend_warm
        ? "(社團聚餐的合照。你站在語彤旁邊,笑得很自然。)"
        : "(社團聚餐的合照。你站在最邊邊,手機螢幕還亮著。)",
  },
  {
    name: "部落格存檔.html", kind: "html", folder: "下載", size: "36 KB",
    when: (g) => g.flags.rangePracticeBypassed === true,
    content: () => "「過來人」的資安小學堂前三課存檔。\n\n你發現自己反覆回頭看同一段話:同一個發現,可以用在很不一樣的地方。",
  },
  {
    name: "北灣小舖_委託.txt", kind: "txt", folder: "下載", size: "1 KB",
    when: (g) => g.flags.took_job === true,
    content: () => "委託人:匿名(透過中間人)\n目標:northbay.biz 搜尋功能\n酬勞:NT$3,000\n備註:別留真實聯絡方式。",
  },
  {
    name: "校規節錄.pdf", kind: "pdf", folder: "下載", size: "98 KB",
    when: (g) => g.risk >= 25 || g.flags.it_warned_heeded === true || g.flags.it_warned_ignored === true,
    content: () => "校園資訊安全規範(節錄)\n\n第 7 條:未經授權,不得對校內外系統進行任何形式的測試。\n第 8 條:違反者依校規議處,情節重大者移送司法機關。",
  },
  {
    name: "感謝信.txt", kind: "txt", folder: "下載", size: "1 KB",
    when: (g) => g.flags.bounty_taken === true,
    content: () => "謝謝你的來信,我們已修好那個洞。\n\n——北灣小舖 全體同仁",
  },
];

const FOLDERS = ["文件", "圖片", "下載"];

export default function FolderApp() {
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [folder, setFolder] = useState("文件");
  const [selected, setSelected] = useState<string | null>(null);

  const trash = game.trashItems;
  const available = FILES.filter((f) => !f.when || f.when(game));
  const inTrash = available.filter((f) => trash.includes(f.name));
  const visible = available.filter((f) => f.folder === folder && !trash.includes(f.name));
  const current = available.find((f) => f.name === selected && !trash.includes(f.name)) ?? null;

  function moveToTrash(name: string) {
    patchGame({ trashItems: [...trash, name] });
    setSelected(null);
  }

  function restoreAll() {
    patchGame({ trashItems: [] });
  }

  return (
    <div className="flex h-full text-xs bg-[#f4f8ff] text-[#1d2b4d]">
      <div className="w-32 shrink-0 border-r border-[#c9d8f5] bg-[#e6eefc] p-2 space-y-0.5">
        <div className="px-2 py-1 text-[10px] font-bold text-[#6b7ba0]">我的電腦</div>
        {FOLDERS.map((name) => {
          const n = available.filter((f) => f.folder === name && !trash.includes(f.name)).length;
          return (
            <button
              key={name}
              onClick={() => {
                setFolder(name);
                setSelected(null);
              }}
              className={`w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded-md ${
                folder === name ? "bg-[var(--accent)] text-white" : "hover:bg-white/70"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span>📁</span>
                {name}
              </span>
              <span className={folder === name ? "text-white/80" : "text-[#8a97b8]"}>{n}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[#c9d8f5] bg-white">
          <span className="text-[#8a97b8]">我的電腦 ›</span>
          <span className="font-medium">{folder}</span>
          <span className="ml-auto text-[#8a97b8]">{visible.length} 個項目</span>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {visible.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-center text-[#6b7ba0]">
              <div className="text-3xl">📂</div>
              <div>這個資料夾目前是空的</div>
              {inTrash.length > 0 && (
                <>
                  <div className="text-[#8a97b8]">有 {inTrash.length} 個檔案在垃圾桶裡</div>
                  <button
                    onClick={restoreAll}
                    className="px-3 py-1 rounded-md border border-[#9db8ea] bg-white hover:bg-[#eef4ff]"
                  >
                    全部還原
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2">
              {visible.map((f) => (
                <button
                  key={f.name}
                  onClick={() => setSelected(f.name)}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-lg border ${
                    selected === f.name ? "border-[var(--accent)] bg-white shadow-sm" : "border-transparent hover:bg-white/80"
                  }`}
                >
                  <span
                    className={`w-10 h-12 rounded-md bg-gradient-to-b ${KIND_STYLE[f.kind].bg} flex items-end justify-center pb-1 text-[9px] font-bold text-white shadow`}
                  >
                    {KIND_STYLE[f.kind].label}
                  </span>
                  <span className="text-center break-all leading-tight">{f.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {current && (
          <div className="border-t border-[#c9d8f5] bg-white p-3 flex flex-col gap-2 max-h-[45%]">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-medium truncate">{current.name}</div>
                <div className="text-[#8a97b8]">{current.size}</div>
              </div>
              <button
                onClick={() => moveToTrash(current.name)}
                className="shrink-0 px-2.5 py-1 rounded-md border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb] hover:brightness-95"
              >
                丟進垃圾桶
              </button>
            </div>
            <p className="whitespace-pre-wrap leading-relaxed text-[#35466d] overflow-y-auto">{current.content(game)}</p>
          </div>
        )}
      </div>
    </div>
  );
}
