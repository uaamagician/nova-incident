"use client";

import { useState, useRef, useEffect } from "react";
import { useDesktopStore } from "@/lib/store";
import { attemptLogin, searchBooks, searchListings, searchProducts, searchPulse } from "@/lib/sandboxDb";

type Mode = "idle" | "await-username" | "await-password";
type Target = "school.library" | "range.practice" | "northbay.biz" | "pulse.social" | "glowdesk.biz";

const LIB: Target = "school.library";
const RANGE: Target = "range.practice";
const JOB: Target = "northbay.biz";
const PULSE: Target = "pulse.social";
const GLOW: Target = "glowdesk.biz";
const CMD_INFO: { cmd: string; args?: string; desc: string }[] = [
  { cmd: "help", desc: "列出可用指令" },
  { cmd: "ls", desc: "列出目前位置的檔案" },
  { cmd: "status", desc: "查看章節、風險值與金錢" },
  { cmd: "connect", args: "<目標>", desc: "連線到目標主機" },
  { cmd: "login", desc: "登入練習靶場(需先連線)" },
  { cmd: "search", args: "<關鍵字>", desc: "在已連線的搜尋頁搜尋" },
];
const TARGETS: Target[] = [LIB, RANGE, JOB, PULSE, GLOW];

interface Suggestion {
  label: string;
  fill: string;
  desc: string;
}

// Xcode-style suggestions: prefix matches first, then loose "contains" matches.
function rank<T>(items: T[], key: (t: T) => string, q: string): T[] {
  const pre = items.filter((i) => key(i).startsWith(q));
  const mid = items.filter((i) => !key(i).startsWith(q) && key(i).includes(q));
  return [...pre, ...mid];
}

function getSuggestions(input: string, readMail: string[], flags: Record<string, boolean>, risk: number): Suggestion[] {
  if (!input) return [];
  const sp = input.indexOf(" ");
  if (sp === -1) {
    return rank(CMD_INFO, (c) => c.cmd, input.toLowerCase())
      .filter((c) => !(c.cmd === input && !c.args))
      .map((c) => ({
        label: c.args ? `${c.cmd} ${c.args}` : c.cmd,
        fill: c.args ? `${c.cmd} ` : c.cmd,
        desc: c.desc,
      }));
  }
  const verb = input.slice(0, sp);
  const partial = input.slice(sp + 1).toLowerCase();
  if (verb === "connect") {
    const known = TARGETS.filter((t) => {
      if (t === JOB) return readMail.includes("m5");
      if (t === PULSE) return risk >= 10 || flags.path_greed === true;
      if (t === GLOW) return flags.path_greed === true;
      return true;
    });
    return rank(known, (t) => t, partial)
      .filter((t) => t !== partial)
      .map((t) => ({
        label: t,
        fill: `connect ${t}`,
        desc:
          t === LIB
            ? "圖書館館藏查詢(新手練習)"
            : t === RANGE
            ? "練習用的靶場"
            : t === JOB
            ? "商品搜尋頁(委託目標)"
            : t === PULSE
            ? "動態牆搜尋頁(委託目標)"
            : "店家評價查詢頁(委託目標)",
      }));
  }
  return [];
}

export default function TerminalApp() {
  const [lines, setLines] = useState<string[]>([
    "VINS Terminal v0.1",
    "輸入 help 查看可用指令",
  ]);
  const [input, setInput] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [pendingUser, setPendingUser] = useState("");
  const [loginFails, setLoginFails] = useState(0);
  const [searchFails, setSearchFails] = useState(0);
  const [pulseFails, setPulseFails] = useState(0);
  const [glowFails, setGlowFails] = useState(0);
  const chapter = useDesktopStore((s) => s.game.chapter);
  const risk = useDesktopStore((s) => s.game.risk);
  const money = useDesktopStore((s) => s.game.money);
  const flags = useDesktopStore((s) => s.game.flags);
  const readMail = useDesktopStore((s) => s.game.readMail);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);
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
      print("[提示] 看到語法錯誤是好事:代表你輸入的內容真的跑進查詢裡了。想想看,被你擠壞的結尾要怎麼處理掉?");
      return;
    }
    if (result.rows.length === 0) {
      print("[練習靶場] 登入失敗:帳號或密碼不正確。");
      const fails = loginFails + 1;
      setLoginFails(fails);
      if (fails === 1) {
        print(
          "[提示] 這個靶場是把你輸入的內容直接拼進這段查詢:",
          "  SELECT username, role FROM users WHERE username = '<帳號>' AND password = '<密碼>'"
        );
      } else if (fails === 2) {
        print(
          "[提示] 密碼大概猜不到,但帳號欄位本身如果能讓判斷式變成「永遠成立」,後面的密碼檢查可能就不重要了。"
        );
      } else if (fails === 3) {
        print(
          "[提示] 三個工具:單引號 ' 可以提前結束字串;OR 1=1 永遠成立;兩個減號 -- 會把後面全部變成註解。",
          "  帳號欄位自己組合看看,密碼隨便填。"
        );
      } else if (fails >= 5) {
        print("[提示·答案] 帳號欄輸入:  ' OR 1=1 --   密碼隨便填。(記得中間的空格)");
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

  async function runLibrarySearch(keyword: string) {
    if (!keyword) {
      print("用法:search <書名關鍵字>,例如 search 資料庫");
      return;
    }
    const res = await searchBooks(keyword);
    print(`[館藏系統] 執行的查詢:${res.query}`, `[館藏系統] 參數(你輸入的字):'%${keyword}%'`);
    if (res.rows.length === 0) {
      print("[館藏系統] 沒有符合的書。");
    } else {
      for (const r of res.rows) print(`  《${r.title}》 ${r.author}`);
    }
    const hasQuote = /['"-]/.test(keyword);
    const f = useDesktopStore.getState().game.flags;
    const newFlags: Record<string, boolean> = { ...f };
    let changed = false;
    if (res.rows.length > 0 && !f.lib_search) {
      newFlags.lib_search = true;
      changed = true;
      print(
        "[AI 助手] 第一次資料庫查詢完成!你輸入的關鍵字被放進 LIKE '%…%' 裡,資料庫回傳符合的列。",
        "[AI 助手] 想看看「不一樣的輸入」會怎樣嗎?試著在關鍵字裡加一個單引號,例如:search 資料庫'"
      );
    }
    if (hasQuote && !f.lib_quote_tried) {
      newFlags.lib_quote_tried = true;
      changed = true;
      print(
        "[館藏系統] 你輸入的符號被當成「一般文字」處理了,查詢的結構完全沒有改變。",
        "[AI 助手] 這就是「參數化查詢」:資料和指令是分開送出的。待會你會看到,不是每個系統都這樣寫——準備好了就 connect range.practice。"
      );
    }
    if (changed) {
      patchGame({ flags: newFlags });
      pushToast("完成新手練習,知識庫新增了內容。", "good");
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
      print("[提示] 語法錯誤代表你的輸入真的進到查詢裡了。檢查引號、欄位數,以及結尾剩下的 %' 有沒有被 -- 註解掉。");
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
          risk: Math.min(100, risk + 6),
          flags: { ...flags, northbayLeaked: true },
        });
        print(
          "[系統] 搜尋結果裡混進了一筆不屬於商品列表的資料——這就是「搜尋功能有漏洞」的證據。",
          "[系統] 錢不是從資料庫裡來的:委託人要的是「測試結果」。把結果交給中間人才會付款,去信箱看看。",
          "[提醒] 這次連線已經留在對方的存取紀錄裡了(風險 +6)。"
        );
      }
    } else {
      const fails = searchFails + 1;
      setSearchFails(fails);
      if (fails === 1) {
        print(
          "[提示] 這個搜尋是把關鍵字直接拼進這段查詢:",
          "  SELECT name, price FROM products WHERE name LIKE '%<關鍵字>%'"
        );
      } else if (fails === 3) {
        print(
          "[提示] 用 ' 跳出字串,接 UNION SELECT <兩個欄位> FROM <另一張表>,最後用 -- 註解掉結尾。",
          "  管理用的備註表叫 admin_notes,裡面有個欄位叫 note;價格那欄可以隨便放個數字。"
        );
      } else if (fails >= 5) {
        print("[提示·答案] search x' UNION SELECT note, 0 FROM admin_notes --");
      } else if (fails === 2) {
        print(
          "[提示] 這個搜尋只會回傳「商品名稱」和「價格」兩欄。如果能讓資料庫從另一張表(例如管理用的備註表)多擠出一欄位數、型別都對得上的資料接在後面……"
        );
      }
    }
  }

  async function runPulseSearch(keyword: string) {
    if (!keyword) {
      print("用法:search <帳號關鍵字>");
      return;
    }
    const result = await searchPulse(keyword);
    if (result.error) {
      print(`[pulse.social] 查詢語法錯誤:${result.error}`);
      print("[提示] 語法錯誤代表你的輸入真的進到查詢裡了。檢查引號、欄位數,以及結尾剩下的 %' 有沒有被 -- 註解掉。");
      return;
    }
    if (result.rows.length === 0) {
      print("[pulse.social] 沒有符合的貼文。");
    } else {
      for (const row of result.rows) print(`  @${row.username}:${row.content}`);
    }
    if (result.leaked) {
      setPulseFails(0);
      if (!flags.pulseLeaked) {
        patchGame({
          risk: Math.min(100, risk + 8),
          flags: { ...flags, pulseLeaked: true },
        });
        print(
          "[系統] 搜尋結果裡混進了一筆不該被公開查到的紀錄——這份委託要的其實是這個。",
          "[系統] 回「案源」看『社群帳號近況整理』,你可以決定要不要把這份資料交出去。",
          "[提醒] 這次連線已經留在對方的存取紀錄裡了(風險 +8)。"
        );
      }
    } else {
      const fails = pulseFails + 1;
      setPulseFails(fails);
      if (fails === 1) {
        print(
          "[提示] 這個搜尋是把帳號關鍵字直接拼進這段查詢:",
          "  SELECT username, content FROM pulse_posts WHERE username LIKE '%<關鍵字>%'"
        );
      } else if (fails === 2) {
        print(
          "[提示] 這個搜尋只會回傳「帳號」和「貼文內容」兩欄。如果能讓資料庫從另一張表多擠出一樣兩欄、型別都對得上的資料接在後面……"
        );
      } else if (fails === 3) {
        print(
          "[提示] 用 ' 跳出字串,接 UNION SELECT <兩個欄位> FROM <另一張表>,最後用 -- 註解掉結尾。",
          "  委託人說的「另外整理的紀錄」放在一張叫 private_logs 的表,裡面有個欄位叫 note。"
        );
      } else if (fails >= 5) {
        print("[提示·答案] search x' UNION SELECT note, 0 FROM private_logs --");
      }
    }
  }

  async function runGlowSearch(keyword: string) {
    if (!keyword) {
      print("用法:search <店名關鍵字>");
      return;
    }
    const result = await searchListings(keyword);
    if (result.error) {
      print(`[glowdesk.biz] 查詢語法錯誤:${result.error}`);
      print("[提示] 語法錯誤代表你的輸入真的進到查詢裡了。檢查引號、欄位數,以及結尾剩下的 %' 有沒有被 -- 註解掉。");
      return;
    }
    if (result.rows.length === 0) {
      print("[glowdesk.biz] 沒有符合的店家。");
    } else {
      for (const row of result.rows) print(`  ${row.name}　評分 ${row.rating}`);
    }
    if (result.leaked) {
      setGlowFails(0);
      if (!flags.reviewLeaked) {
        patchGame({
          risk: Math.min(100, risk + 8),
          flags: { ...flags, reviewLeaked: true },
        });
        print(
          "[系統] 搜尋結果裡混進了一組不屬於店家清單的帳號——這就是能讓機器人登入發文的後台帳號。",
          "[系統] 回「案源」看『新店口碑經營』,案子現在可以交付了。",
          "[提醒] 這次連線已經留在對方的存取紀錄裡了(風險 +8)。"
        );
      }
    } else {
      const fails = glowFails + 1;
      setGlowFails(fails);
      if (fails === 1) {
        print(
          "[提示] 這個搜尋是把店名關鍵字直接拼進這段查詢:",
          "  SELECT name, rating FROM listings WHERE name LIKE '%<關鍵字>%'"
        );
      } else if (fails === 2) {
        print(
          "[提示] 這個搜尋只會回傳「店名」和「評分」兩欄。如果能讓資料庫從另一張表多擠出一樣兩欄的資料接在後面……"
        );
      } else if (fails === 3) {
        print(
          "[提示] 用 ' 跳出字串,接 UNION SELECT <兩個欄位> FROM <另一張表>,最後用 -- 註解掉結尾。",
          "  後台帳號放在一張叫 vendor_accounts 的表,裡面有 account 和 token 兩個欄位。"
        );
      } else if (fails >= 5) {
        print("[提示·答案] search x' UNION SELECT account, token FROM vendor_accounts --");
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
        "新手建議:先 connect school.library,搜尋一本書。",
        "連線後可用的指令會不一樣,先用 connect 試試看。"
      );
    } else if (verb === "ls") {
      if (target === LIB) print(`${LIB}  館藏.db(唯讀)`);
      else if (target === RANGE) print(`${RANGE}  筆記.txt`);
      else if (target === JOB) print(`${JOB}  筆記.txt`);
      else if (target === PULSE) print(`${PULSE}  動態牆.db(唯讀)`);
      else if (target === GLOW) print(`${GLOW}  店家清單.db(唯讀)`);
      else print("練習靶場.txt  筆記.txt");
    } else if (verb === "status") {
      print(`目前章節:${chapter}　風險值:${risk}　金錢:NT$${money}`);
    } else if (verb === "connect") {
      const t = rest || "(未指定)";
      if (t === LIB) {
        setTarget(LIB);
        print(`正在連線到 ${t} ...`, "已連線。這是校園圖書館的館藏查詢,輸入 search <書名關鍵字>,例如 search 資料庫。");
      } else if (t === RANGE) {
        setTarget(RANGE);
        setLoginFails(0);
        print(`正在連線到 ${t} ...`, "已連線。這是練習用的登入頁面,輸入 login 試試看。");
        if (!flags.lib_search) print("[提示] 還沒碰過資料庫查詢?建議先 connect school.library 熟悉一下,再回來。");
      } else if (t === JOB && readMail.includes("m5")) {
        setTarget(JOB);
        setSearchFails(0);
        print(`正在連線到 ${t} ...`, "已連線。這是一個商品搜尋頁面,輸入 search <關鍵字> 試試看。");
      } else if (t === PULSE && (risk >= 10 || flags.path_greed)) {
        setTarget(PULSE);
        setPulseFails(0);
        print(`正在連線到 ${t} ...`, "已連線。這是一個動態牆搜尋頁,輸入 search <帳號關鍵字> 試試看。");
      } else if (t === GLOW && flags.path_greed) {
        setTarget(GLOW);
        setGlowFails(0);
        print(`正在連線到 ${t} ...`, "已連線。這是店家評價查詢頁,輸入 search <店名關鍵字> 試試看。");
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
      if (target === LIB) {
        await runLibrarySearch(rest);
      } else if (target === JOB) {
        await runSearch(rest);
      } else if (target === PULSE) {
        await runPulseSearch(rest);
      } else if (target === GLOW) {
        await runGlowSearch(rest);
      } else {
        print("尚未連線到可搜尋的目標。先用 connect 連線,例如 connect school.library。");
      }
    } else {
      print(`找不到指令:${verb}`);
    }
    setInput("");
  }

  const suggestions = mode === "idle" ? getSuggestions(input, readMail, flags, risk) : [];
  const active = suggestions[Math.min(sel, Math.max(0, suggestions.length - 1))];

  function accept(sg: Suggestion) {
    setInput(sg.fill);
    setSel(0);
    inputRef.current?.focus();
  }

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      run(input);
      setSel(0);
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (active) accept(active);
    } else if (suggestions.length > 0 && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const n = suggestions.length;
      setSel((i) => (e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n));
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
      {suggestions.length > 0 && (
        <div className="border-t border-[#2a2e38] bg-[#1b1e27] px-3 py-1.5">
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((sg, i) => (
              <button
                key={sg.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => accept(sg)}
                className={`px-2 py-0.5 rounded-md border ${
                  i === sel ? "bg-[#2b6f55] border-[#3ddc97] text-white" : "border-[#3a3f4b] text-[#aab0c0] hover:bg-white/5"
                }`}
              >
                {sg.label}
              </button>
            ))}
          </div>
          {active && (
            <div className="mt-1 text-[10px] text-[#7a8094]">
              {active.desc}　<span className="text-[#5a6074]">Tab 或點一下補完 · ↑↓ 切換</span>
            </div>
          )}
        </div>
      )}
      <div className="flex items-center border-t border-[#2a2e38] px-3 py-2">
        <span className="mr-1 text-emerald-400">{mode === "idle" ? "$" : ">"}</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setSel(0);
          }}
          onKeyDown={handleKey}
          type={mode === "await-password" ? "password" : "text"}
          className="flex-1 bg-transparent outline-none"
          autoFocus
        />
      </div>
    </div>
  );
}
