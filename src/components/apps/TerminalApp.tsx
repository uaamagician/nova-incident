"use client";

import { useState, useRef, useEffect } from "react";
import { useDesktopStore } from "@/lib/store";
import { attemptLogin, searchProducts } from "@/lib/sandboxDb";

type Mode = "idle" | "await-username" | "await-password";
type Target = "range.practice" | "northbay.biz";

const RANGE: Target = "range.practice";
const JOB: Target = "northbay.biz";
const COMMANDS = ["help", "ls", "status", "connect", "login", "search"];
const TARGETS: Target[] = [RANGE, JOB];
const HINT_AFTER_FAILS = 2;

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
  const [target, setTarget] = useState<Target | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [pendingUser, setPendingUser] = useState("");
  const [loginFails, setLoginFails] = useState(0);
  const [searchFails, setSearchFails] = useState(0);
  const chapter = useDesktopStore((s) => s.game.chapter);
  const risk = useDesktopStore((s) => s.game.risk);
  const money = useDesktopStore((s) => s.game.money);
  const flags = useDesktopStore((s) => s.game.flags);
  const readMail = useDesktopStore((s) => s.game.readMail);
  const transactions = useDesktopStore((s) => s.game.transactions);
  const unlockedApps = useDesktopStore((s) => s.game.unlockedApps);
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
      const fails = loginFails + 1;
      setLoginFails(fails);
      if (fails === HINT_AFTER_FAILS) {
        print(
          "[提示] 密碼大概猜不到,但帳號欄位本身如果能讓判斷式變成「永遠成立」,後面的密碼檢查可能就不重要了。"
        );
      }
      return;
    }
    const row = result.rows[0];
    print(`[練習靶場] 登入成功,歡迎 ${row.username}(權限:${row.role}）。`);
    setLoginFails(0);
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

  async function runSearch(keyword: string) {
    if (!keyword) {
      print("用法:search <關鍵字>");
      return;
    }
    const result = await searchProducts(keyword);
    if (result.error) {
      print(`[northbay.biz] 查詢語法錯誤:${result.error}`);
      return;
    }
    if (result.rows.length === 0) {
      print("[northbay.biz] 沒有符合的商品。");
    } else {
      for (const row of result.rows) {
        print(`  ${row.name}　NT$${row.price}`);
      }
    }
    if (result.leaked) {
      setSearchFails(0);
      if (!flags.northbayLeaked) {
        patchGame({
          risk: Math.min(100, risk + 10),
          money: money + 3000,
          flags: { ...flags, northbayLeaked: true },
          unlockedApps: unlockedApps.includes("wallet") ? unlockedApps : [...unlockedApps, "wallet"],
          transactions: [
            ...transactions,
            {
              label: "北灣小舖 · 委託款",
              detail: "透過中間人收到的匿名轉帳,用來測試 northbay.biz 的搜尋功能是否安全。",
              amount: 3000,
              at: Date.now(),
            },
          ],
        });
        print(
          "[系統] 搜尋結果裡混進了一筆不屬於商品列表的資料。",
          "[匯款通知] 收到一筆轉帳:NT$3,000。",
          "[系統] 桌面新增「錢包」應用程式。"
        );
      }
    } else {
      const fails = searchFails + 1;
      setSearchFails(fails);
      if (fails === HINT_AFTER_FAILS) {
        print(
          "[提示] 這個搜尋只會回傳「商品名稱」和「價格」兩欄。如果能讓資料庫從另一張表(例如管理用的備註表)多擠出一欄位數、型別都對得上的資料接在後面……"
        );
      }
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
    const sp = trimmed.indexOf(" ");
    const verb = sp === -1 ? trimmed : trimmed.slice(0, sp);
    const rest = sp === -1 ? "" : trimmed.slice(sp + 1).trim();

    if (verb === "help") {
      print(
        "可用指令:help, connect <目標>, login, search <關鍵字>, ls, status",
        "連線後可用的指令會不一樣,先用 connect 試試看。"
      );
    } else if (verb === "ls") {
      if (target === RANGE) print(`${RANGE}  筆記.txt`);
      else if (target === JOB) print(`${JOB}  筆記.txt`);
      else print("練習靶場.txt  筆記.txt");
    } else if (verb === "status") {
      print(`目前章節:${chapter}　風險值:${risk}　金錢:NT$${money}`);
    } else if (verb === "connect") {
      const t = rest || "(未指定)";
      if (t === RANGE) {
        setTarget(RANGE);
        setLoginFails(0);
        print(`正在連線到 ${t} ...`, "已連線。這是練習用的登入頁面,輸入 login 試試看。");
      } else if (t === JOB && readMail.includes("m5")) {
        setTarget(JOB);
        setSearchFails(0);
        print(`正在連線到 ${t} ...`, "已連線。這是一個商品搜尋頁面,輸入 search <關鍵字> 試試看。");
      } else {
        print(`正在連線到 ${t} ...`, "連線逾時:目標不存在,或你還沒解鎖這個地址。");
      }
    } else if (verb === "login") {
      if (target !== RANGE) {
        print("尚未連線到練習靶場。先用 connect range.practice 連線。");
      } else {
        setMode("await-username");
        print("帳號:");
      }
    } else if (verb === "search") {
      if (target !== JOB) {
        print("尚未連線到商品搜尋頁面。先用 connect 連線到正確的目標。");
      } else {
        await runSearch(rest);
      }
    } else {
      print(`找不到指令:${verb}`);
    }
    setInput("");
  }

  function handleTabComplete(e: React.KeyboardEvent<HTMLInputElement>) {
    e.preventDefault();
    if (mode !== "idle") return;

    const sp = input.indexOf(" ");
    const verb = sp === -1 ? input : input.slice(0, sp);
    if (sp === -1) {
      const matches = COMMANDS.filter((c) => c.startsWith(verb));
      if (matches.length === 1) setInput(`${matches[0]} `);
      else if (matches.length > 1) setInput(commonPrefix(matches));
      return;
    }
    if (verb === "connect") {
      const partial = input.slice(sp + 1);
      const matches = TARGETS.filter((t) => t.startsWith(partial));
      if (matches.length === 1) setInput(`connect ${matches[0]}`);
      else if (matches.length > 1) setInput(`connect ${commonPrefix(matches)}`);
    }
  }

  return (
    <div className="flex flex-col h-full font-mono text-xs bg-[#14161d] text-[#d8dbe6]">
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
