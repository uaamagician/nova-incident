"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";

interface FileItem {
  name: string;
  icon: string;
  content: string;
}

export default function FolderApp() {
  const trashItems = useDesktopStore((s) => s.game.trashItems);
  const flags = useDesktopStore((s) => s.game.flags);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [selected, setSelected] = useState<string | null>(null);

  const files: FileItem[] = [
    {
      name: "練習筆記.txt",
      icon: "📄",
      content: "靶場帳號:admin / guest\n密碼都猜不到,但帳號欄位好像有機會動手腳。再試試看。",
    },
    {
      name: "截圖.png",
      icon: "🖼️",
      content: "(圖片檔,這台電腦裝的檢視器打不開它)",
    },
    {
      name: "報告草稿.docx",
      icon: "📝",
      content:
        "《常見網站漏洞分類》期中報告(草稿)\n\n一、輸入驗證不足......\n二、[待補,柏宇說我這部分還沒交]\n三、資料外洩案例......\n\n——這部分本來是我負責的。",
    },
    ...(flags.northbayLeaked
      ? [
          {
            name: "轉帳明細.txt",
            icon: "💸",
            content:
              "北灣小舖 · 委託款 NT$3,000\n匯款方式:加密貨幣轉帳,無法追溯本名。\n\n你把這筆錢花在哪裡,跟這筆錢是怎麼來的,可能一樣重要。",
          },
        ]
      : []),
  ];

  const current = files.find((f) => f.name === selected) ?? null;

  function moveToTrash(name: string) {
    if (!trashItems.includes(name)) {
      patchGame({ trashItems: [...trashItems, name] });
    }
    setSelected(null);
  }

  const visible = files.filter((f) => !trashItems.includes(f.name));

  return (
    <div className="flex flex-col h-full text-xs">
      <div className="flex-1 grid grid-cols-3 gap-2 p-3 content-start overflow-y-auto">
        {visible.map((f) => (
          <button
            key={f.name}
            onClick={() => setSelected(f.name)}
            onDoubleClick={() => moveToTrash(f.name)}
            className={`flex flex-col items-center gap-1 p-2 rounded ${
              selected === f.name ? "bg-sky-700/40" : "hover:bg-white/10"
            }`}
            title="點一下預覽,雙擊丟進垃圾桶"
          >
            <span className="text-2xl">{f.icon}</span>
            <span className="text-center break-all">{f.name}</span>
          </button>
        ))}
        {visible.length === 0 && <div className="col-span-3 text-[#9aa0b0] p-2">資料夾是空的</div>}
      </div>
      {current && (
        <div className="border-t border-[#2a2e38] p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="font-medium">{current.name}</div>
            <button
              onClick={() => moveToTrash(current.name)}
              className="px-2 py-0.5 rounded border border-[#3a3f4b] text-[#9aa0b0] hover:bg-white/5"
            >
              丟進垃圾桶
            </button>
          </div>
          <p className="whitespace-pre-wrap leading-relaxed text-[#c3c7d1] max-h-24 overflow-y-auto">
            {current.content}
          </p>
        </div>
      )}
    </div>
  );
}
