"use client";

import { useState, useRef, useEffect } from "react";
import { useDesktopStore } from "@/lib/store";

export default function TerminalApp() {
  const [lines, setLines] = useState<string[]>([
    "Nova Terminal v0.1",
    "輸入 help 查看可用指令",
  ]);
  const [input, setInput] = useState("");
  const chapter = useDesktopStore((s) => s.game.chapter);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  function run(cmd: string) {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    const out: string[] = [`$ ${trimmed}`];
    const [verb, ...rest] = trimmed.split(" ");

    if (verb === "help") {
      out.push("可用指令:help, connect <目標>, ls, status");
    } else if (verb === "ls") {
      out.push("練習靶場.target  筆記.txt");
    } else if (verb === "status") {
      out.push(`目前章節:${chapter}`);
    } else if (verb === "connect") {
      const target = rest.join(" ") || "(未指定)";
      out.push(`正在連線到 ${target} ...`);
      out.push("(這一關的具體謎題內容,等故事段落做好後再補上)");
    } else {
      out.push(`找不到指令:${verb}`);
    }
    setLines((l) => [...l, ...out]);
    setInput("");
  }

  return (
    <div className="flex flex-col h-full font-mono text-xs">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {lines.map((l, i) => (
          <div key={i} className="whitespace-pre-wrap">
            {l}
          </div>
        ))}
      </div>
      <div className="flex items-center border-t border-[#2a2e38] px-3 py-2">
        <span className="mr-1 text-emerald-400">$</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run(input)}
          className="flex-1 bg-transparent outline-none"
          autoFocus
        />
      </div>
    </div>
  );
}
