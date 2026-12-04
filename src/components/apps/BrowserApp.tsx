"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { PAGES } from "@/lib/webpages";

interface Tab {
  id: string;
  history: string[];
  index: number;
}

let tabSeq = 1;
function makeTab(home: string): Tab {
  return { id: `tab-${tabSeq++}`, history: [home], index: 0 };
}

interface Site {
  name: string;
  host: string;
  color: string;
}

const SITES: { match: (u: string) => boolean; site: Site }[] = [
  { match: (u) => u.startsWith("wave://blog"), site: { name: "資安小學堂", host: "blog.wave", color: "#2f9e5a" } },
  { match: (u) => u.startsWith("wave://campus"), site: { name: "校園公布欄", host: "campus.wave", color: "#2f74ea" } },
  { match: (u) => u.startsWith("wave://forum"), site: { name: "夜貓子論壇", host: "forum.wave", color: "#f08a2e" } },
  { match: (u) => u.startsWith("wave://news"), site: { name: "資安新聞週報", host: "news.wave", color: "#d94a4a" } },
  { match: (u) => u.startsWith("wave://job"), site: { name: "北灣小舖", host: "northbay.biz", color: "#a1673a" } },
];
const HOME_SITE: Site = { name: "Wave", host: "wave", color: "#5b8def" };

function siteOf(url: string): Site {
  return SITES.find((s) => s.match(url))?.site ?? HOME_SITE;
}

const BOOKMARKS = [
  { label: "首頁", url: "wave://home" },
  { label: "資安小學堂", url: "wave://blog" },
  { label: "校園公布欄", url: "wave://campus" },
  { label: "夜貓子論壇", url: "wave://forum" },
  { label: "資安週報", url: "wave://news" },
];

function Favicon({ color, size = 14 }: { color: string; size?: number }) {
  return (
    <span
      className="inline-block rounded-full shrink-0"
      style={{ width: size, height: size, background: `radial-gradient(circle at 30% 30%, #fff8, ${color} 60%)` }}
    />
  );
}

function renderBody(text: string, dark: boolean) {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  let para: string[] = [];
  let code: string[] = [];
  const flushPara = () => {
    if (para.length) {
      out.push(
        <p key={`p${out.length}`} className="whitespace-pre-wrap leading-relaxed mb-3">
          {para.join("\n")}
        </p>
      );
      para = [];
    }
  };
  const flushCode = () => {
    if (code.length) {
      out.push(
        <pre
          key={`c${out.length}`}
          className={`font-mono text-[12px] rounded-md px-3 py-2 mb-3 overflow-x-auto ${
            dark ? "bg-[#0f1218] text-[#9fe8c7]" : "bg-[#eef2f7] text-[#1d4d3a]"
          }`}
        >
          {code.join("\n")}
        </pre>
      );
      code = [];
    }
  };
  for (const line of lines) {
    if (line.trim() === "") {
      flushPara();
      flushCode();
    } else if (/^ {2}\S/.test(line)) {
      flushPara();
      code.push(line.trim());
    } else {
      flushCode();
      para.push(line);
    }
  }
  flushPara();
  flushCode();
  return out;
}

function searchPages(q: string) {
  const k = q.trim().toLowerCase();
  if (!k) return [];
  return Object.entries(PAGES).filter(
    ([url, p]) => url !== "wave://home" && (p.title.toLowerCase().includes(k) || p.body.toLowerCase().includes(k))
  );
}

export default function BrowserApp() {
  const flags = useDesktopStore((s) => s.game.flags);
  const prefs = useDesktopStore((s) => s.prefs);
  const home = prefs.browserHome;
  const dark = prefs.browserDark;

  const [tabs, setTabs] = useState<Tab[]>(() => [makeTab(home)]);
  const [activeId, setActiveId] = useState(tabs[0].id);
  const [loading, setLoading] = useState(false);
  const addressRef = useRef<HTMLInputElement>(null);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (loadTimer.current) clearTimeout(loadTimer.current);
  }, []);

  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];
  const url = active.history[active.index];
  const isSearch = url.startsWith("wave://search?q=");
  const query = isSearch ? decodeURIComponent(url.slice("wave://search?q=".length)) : "";
  const page = PAGES[url];
  const site = siteOf(url);

  // 讀過的頁面記成 seen:<url>,知識庫靠它解鎖對應的知識卡
  useEffect(() => {
    if (!PAGES[url]) return;
    const g = useDesktopStore.getState();
    const key = `seen:${url}`;
    if (g.game.flags[key]) return;
    g.patchGame({ flags: { ...g.game.flags, [key]: true } });
  }, [url]);

  const c = dark
    ? { strip: "#1b1d23", tab: "#2a2d35", tabOn: "#33373f", bar: "#33373f", pill: "#23262d", page: "#1b1e25", text: "#d8dbe6", sub: "#8f95a6", line: "#2f333c", chip: "#2a2d35" }
    : { strip: "#dee1e6", tab: "#cfd3da", tabOn: "#ffffff", bar: "#ffffff", pill: "#eef1f6", page: "#ffffff", text: "#1f2937", sub: "#6b7280", line: "#e3e6ec", chip: "#eef1f6" };

  function startLoading() {
    setLoading(true);
    if (loadTimer.current) clearTimeout(loadTimer.current);
    loadTimer.current = setTimeout(() => setLoading(false), 420);
  }

  function go(raw: string) {
    let target = raw.trim();
    if (!target) return;
    if (!target.startsWith("wave://")) target = `wave://search?q=${encodeURIComponent(target)}`;
    startLoading();
    setTabs((ts) =>
      ts.map((t) => {
        if (t.id !== active.id) return t;
        const truncated = t.history.slice(0, t.index + 1);
        return { ...t, history: [...truncated, target], index: truncated.length };
      })
    );
  }

  function goFromBar() {
    go(addressRef.current?.value ?? "");
  }

  function step(delta: number) {
    startLoading();
    setTabs((ts) =>
      ts.map((t) => {
        if (t.id !== active.id) return t;
        const i = t.index + delta;
        return i < 0 || i >= t.history.length ? t : { ...t, index: i };
      })
    );
  }

  function addTab() {
    const t = makeTab(home);
    setTabs((ts) => [...ts, t]);
    setActiveId(t.id);
  }

  function closeTab(id: string) {
    setTabs((ts) => {
      const rest = ts.filter((t) => t.id !== id);
      if (rest.length === 0) {
        const fresh = makeTab(home);
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) setActiveId(rest[rest.length - 1].id);
      return rest;
    });
  }

  function tabTitle(t: Tab) {
    const u = t.history[t.index];
    if (u.startsWith("wave://search?q=")) return "搜尋結果";
    return PAGES[u]?.title ?? "找不到網頁";
  }

  const navBtn =
    "w-7 h-7 flex items-center justify-center rounded-full text-sm hover:bg-black/10 disabled:opacity-30 disabled:hover:bg-transparent";

  const isHome = url === "wave://home";
  const links = page?.links?.filter((l) => !l.flag || flags[l.flag]) ?? [];

  return (
    <div className="flex flex-col h-full text-sm" style={{ background: c.page, color: c.text }}>
      <div className="flex items-end gap-0.5 px-2 pt-1.5" style={{ background: c.strip }}>
        {tabs.map((t) => {
          const on = t.id === active.id;
          return (
            <div
              key={t.id}
              onClick={() => setActiveId(t.id)}
              className="group flex items-center gap-1.5 min-w-0 max-w-[170px] flex-1 px-3 py-1.5 rounded-t-lg text-xs cursor-default"
              style={{ background: on ? c.tabOn : c.tab, color: on ? c.text : c.sub }}
            >
              <Favicon color={siteOf(t.history[t.index]).color} />
              <span className="truncate flex-1">{tabTitle(t)}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(t.id);
                }}
                className="w-4 h-4 rounded-full leading-none hover:bg-black/15 shrink-0"
                title="關閉分頁"
              >
                ×
              </button>
            </div>
          );
        })}
        <button onClick={addTab} className="mb-1 ml-1 w-6 h-6 rounded-full hover:bg-black/10" title="新分頁">
          +
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 py-1.5" style={{ background: c.bar, borderBottom: `1px solid ${c.line}` }}>
        <button onClick={() => step(-1)} disabled={active.index === 0} className={navBtn} title="上一頁">←</button>
        <button onClick={() => step(1)} disabled={active.index === active.history.length - 1} className={navBtn} title="下一頁">→</button>
        <button onClick={() => (startLoading(), setTabs((ts) => [...ts]))} className={navBtn} title="重新整理">↻</button>
        <button onClick={() => go(home)} className={navBtn} title="首頁">⌂</button>
        <div className="flex-1 flex items-center gap-2 rounded-full px-3 py-1 mx-1" style={{ background: c.pill }}>
          <span className="text-[11px]" style={{ color: c.sub }}>🔒</span>
          <input
            key={`${active.id}-${url}`}
            ref={addressRef}
            defaultValue={isSearch ? `${query}` : url}
            onKeyDown={(e) => e.key === "Enter" && goFromBar()}
            onFocus={(e) => e.currentTarget.select()}
            className="flex-1 bg-transparent text-xs outline-none"
            style={{ color: c.text }}
            placeholder="輸入網址或搜尋關鍵字"
          />
        </div>
        <button onClick={goFromBar} className="px-3 py-1 text-xs rounded-full text-white" style={{ background: site.color }}>
          前往
        </button>
      </div>

      {prefs.showBookmarks && (
        <div className="flex items-center gap-1 px-2 py-1 overflow-x-auto" style={{ background: c.bar, borderBottom: `1px solid ${c.line}` }}>
          {BOOKMARKS.map((b) => (
            <button
              key={b.url}
              onClick={() => go(b.url)}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] whitespace-nowrap hover:bg-black/10"
              style={{ color: c.sub }}
            >
              <Favicon color={siteOf(b.url).color} size={11} />
              {b.label}
            </button>
          ))}
        </div>
      )}

      <div className="h-0.5 w-full" style={{ background: loading ? undefined : "transparent" }}>
        {loading && <div className="h-full vins-progress" style={{ background: site.color }} />}
      </div>

      <div className="flex-1 overflow-auto">
        {isHome ? (
          <div className="flex flex-col items-center px-6 pt-8 pb-6">
            <div className="text-4xl font-bold tracking-tight mb-1" style={{ color: site.color }}>
              Wave
            </div>
            <div className="text-xs mb-5" style={{ color: c.sub }}>
              想知道什麼?輸入關鍵字,或直接輸入 wave:// 網址
            </div>
            <input
              onKeyDown={(e) => e.key === "Enter" && go(e.currentTarget.value)}
              placeholder="搜尋 Wave…"
              className="w-full max-w-sm rounded-full px-4 py-2 text-sm outline-none border"
              style={{ background: c.pill, borderColor: c.line, color: c.text }}
            />
            <div className="grid grid-cols-4 gap-3 mt-7 w-full max-w-md">
              {BOOKMARKS.slice(1).map((b) => (
                <button key={b.url} onClick={() => go(b.url)} className="flex flex-col items-center gap-1.5 group">
                  <span
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-bold shadow group-hover:scale-105 transition-transform"
                    style={{ background: siteOf(b.url).color }}
                  >
                    {b.label[0]}
                  </span>
                  <span className="text-[11px] text-center" style={{ color: c.sub }}>{b.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : isSearch ? (
          <div className="max-w-xl mx-auto px-6 py-5">
            <div className="text-xs mb-3" style={{ color: c.sub }}>搜尋「{query}」</div>
            {searchPages(query).length === 0 ? (
              <div style={{ color: c.sub }}>找不到相關結果。試試「靶場」「漏洞」「論壇」。</div>
            ) : (
              searchPages(query).map(([u, p]) => (
                <button key={u} onClick={() => go(u)} className="block text-left w-full mb-4">
                  <div className="text-[11px]" style={{ color: c.sub }}>{u}</div>
                  <div className="text-base font-medium hover:underline" style={{ color: siteOf(u).color }}>{p.title}</div>
                  <div className="text-xs line-clamp-2" style={{ color: c.sub }}>{p.body.replace(/\s+/g, " ")}</div>
                </button>
              ))
            )}
          </div>
        ) : page ? (
          <div>
            <div className="flex items-center gap-2 px-6 py-2.5 text-white" style={{ background: site.color }}>
              <Favicon color="#ffffff" size={12} />
              <span className="font-bold text-sm">{site.name}</span>
              <span className="text-[11px] opacity-80">{site.host}</span>
            </div>
            <div className="max-w-xl mx-auto px-6 py-5">
              <h1 className="text-lg font-bold mb-3">{page.title}</h1>
              <div className="text-[13px]">{renderBody(page.body, dark)}</div>
              {links.length > 0 && (
                <div className="mt-4 pt-3 flex flex-col gap-1.5" style={{ borderTop: `1px solid ${c.line}` }}>
                  {links.map((l) => (
                    <button
                      key={l.url}
                      onClick={() => go(l.url)}
                      className="text-left text-xs hover:underline"
                      style={{ color: siteOf(l.url).color }}
                    >
                      → {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-2 px-6 text-center">
            <div className="text-4xl">:(</div>
            <div className="font-medium">找不到這個網頁</div>
            <div className="text-xs" style={{ color: c.sub }}>檢查一下網址有沒有打錯,或回到首頁。</div>
            <button onClick={() => go(home)} className="mt-2 px-4 py-1.5 rounded-full text-xs text-white" style={{ background: HOME_SITE.color }}>
              回到首頁
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
