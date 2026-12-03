"use client";

import { useState, useRef, useEffect } from "react";
import { useDesktopStore } from "@/lib/store";
import { attemptLogin } from "@/lib/sandboxDb";

type Mode = "idle" | "await-username" | "await-password";

const TARGET = "range.practice";
const COMMANDS = ["help", "ls", "status", "connect", "login"];
const TARGETS = [TARGET];

// Longest string that every candidate starts with, so partial matches
// (e.g. two commands sharing a prefix) still complete as far as they can.
function commonPrefix(words: string[]): string {
  if (words.length === 0) return "";
  return words.reduce((a, b) => {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return a.slice(0, i);
  });
}

export default function TerminalApp() {
  const [lines, setLines] = useState<string[]>([
    "VINS Terminal v0.1",
    "輸入 help 查看可用指令",
  ]);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [pendingUser, setPendingUser] = useState("");
  const chapter = useDesktopStore((s) => s.game.chapter);
  const risk = useDesktopStore((s) => s.game.risk);
  const flags = useDesktopStore((s) => s.game.flags);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  function print(...out: string[]) {
    setLines((l) => [...l, ...out]);
  }

  async function submitPassword(password: string) {
    print(`密碼: ${"•".repeat(Math.min(password.length, 24))}`);
    const user = pendingUser;
    setMode("idle");
    setPendingUser("");
    const result = await attemptLogin(user, password);

    if (result.error) {
      print(`[練習靶場] 查詢語法錯誤:${result.error}`);
      return;
    }
    if (result.rows.length === 0) {
      print("[練習靶場] 登入失敗:帳號或密碼不正確。");
      return;
    }
    const row = result.rows[0];
    print(`[練習靶場] 登入成功,歡迎 ${row.username}(權限:${row.role}）。`);
    if (result.bypassed && !flags.rangePracticeBypassed) {
      patchGame({
        risk: Math.min(100, risk + 5),
        flags: { ...flags, rangePracticeBypassed: true },
      });
      print(
        "[AI 助手] 這次送出的帳密有點奇怪,靶場的驗證邏輯好像被繞過去了——這就是部落格文章一直在講的那種問題。"
      );
    }
  }

  async function run(cmd: string) {
    const raw = cmd;
    const trimmed = cmd.trim();

    if (mode === "await-username") {
      print(`帳號: ${raw}`);
      setPendingUser(raw);
      setMode("await-password");
      print("密碼:");
      setInput("");
      return;
    }
    if (mode === "await-password") {
      setInput("");
      await submitPassword(raw);
      return;
    }

    if (!trimmed) return;
    print(`$ ${trimmed}`);
    const [verb, ...rest] = trimmed.split(" ");

    if (verb === "help") {
      print("可用指令:help, connect <目標>, login, ls, status");
    } else if (verb === "ls") {
      print(connected ? `${TARGET}  筆記.txt` : "練習靶場.txt  筆記.txt");
    } else if (verb === "status") {
      print(`目前章節:${chapter}　風險值:${risk}`);
    } else if (verb === "connect") {
      const target = rest.join(" ") || "(未指定)";
      if (target === TARGET) {
        setConnected(true);
        print(`正在連線到 ${target} ...`, "已連線。這是練習用的登入頁面,輸入 login 試試看。");
      } else {
        print(`正在連線到 ${target} ...`, "連線逾時:目標不存在,或你還沒解鎖這個地址。");
      }
    } else if (verb === "login") {
      if (!connected) {
        print("尚未連線到任何目標。先用 connect <目標> 連線。");
      } else {
        setMode("await-username");
        print("帳號:");
      }
    } else {
      print(`找不到指令:${verb}`);
    }
    setInput("");
  }

  function handleTabComplete(e: React.KeyboardEvent<HTMLInputElement>) {
    e.preventDefault();
    if (mode !== "idle") return;

    const [verb, ...rest] = input.split(" ");
    if (rest.length === 0) {
      const matches = COMMANDS.filter((c) => c.startsWith(verb));
      if (matches.length === 1) setInput(`${matches[0]} `);
      else if (matches.length > 1) setInput(commonPrefix(matches));
      return;
    }
    if (verb === "connect") {
      const partial = rest.join(" ");
      const matches = TARGETS.filter((t) => t.startsWith(partial));
      if (matches.length === 1) setInput(`connect ${matches[0]}`);
      else if (matches.length > 1) setInput(`connect ${commonPrefix(matches)}`);
    }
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
        <span className="mr-1 text-emerald-400">{mode === "idle" ? "$" : ">"}</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") run(input);
            else if (e.key === "Tab") handleTabComplete(e);
          }}
          type={mode === "await-password" ? "password" : "text"}
          className="flex-1 bg-transparent outline-none"
          autoFocus
        />
      </div>
    </div>
  );
}
