"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { GIGS, gigDoneFlag, legitDone, type Gig, type GigCategory, type QuizGig } from "@/lib/gigs";

const CHIPS: ("全部" | GigCategory)[] = ["全部", "正規", "灰色", "企業"];
const CAT_STYLE: Record<GigCategory, string> = {
  正規: "bg-[#d6f3df] text-[#1f7a42]",
  灰色: "bg-[#ffe3b0] text-[#8a5a08]",
  企業: "bg-[#d3e1ff] text-[#2a4fb0]",
};

export default function GigsApp() {
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const pushToast = useDesktopStore((s) => s.pushToast);
  const [chip, setChip] = useState<(typeof CHIPS)[number]>("全部");
  const [openId, setOpenId] = useState<string | null>(null);

  const shown = GIGS.filter((g) => chip === "全部" || g.category === chip);
  const gig = GIGS.find((g) => g.id === openId) ?? null;
  const done = (g: Gig) => game.flags[gigDoneFlag(g.id)] === true;
  const open = (g: Gig) => !g.when || g.when(game);

  function applyResult(g: Gig, money: number, risk: number, flags: string[], note: string) {
    const cur = useDesktopStore.getState().game;
    const newFlags = { ...cur.flags, [gigDoneFlag(g.id)]: true };
    flags.forEach((f) => (newFlags[f] = true));
    patchGame({
      flags: newFlags,
      money: cur.money + money,
      risk: Math.max(0, Math.min(100, cur.risk + risk)),
      transactions:
        money > 0
          ? [...cur.transactions, { label: `接案 · ${g.title}`, detail: note, amount: money, at: new Date().getTime() }]
          : cur.transactions,
      unlockedApps:
        money > 0 && !cur.unlockedApps.includes("wallet") ? [...cur.unlockedApps, "wallet"] : cur.unlockedApps,
    });
    pushToast(
      money > 0 ? `完成「${g.title}」,收到 NT$${money.toLocaleString()}。` : `完成「${g.title}」。`,
      g.category === "灰色" ? "warn" : "good"
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#f3f7ff] text-[#1d2b4d] text-xs">
      <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-[#dbe6fb]">
        <span className="font-bold text-sm text-[#2a4fb0]">接案平台</span>
        <span className="text-[#6b7ba0]">已完成正規案件 {legitDone(game)} 件</span>
        <span className="ml-auto text-[#6b7ba0]">餘額 NT${game.money.toLocaleString()} · 風險 {game.risk}</span>
      </div>

      {gig ? (
        <GigDetail
          key={gig.id}
          gig={gig}
          done={done(gig)}
          available={open(gig)}
          onBack={() => setOpenId(null)}
          onFinish={applyResult}
          onDecline={(g, risk, flag) => {
            const cur = useDesktopStore.getState().game;
            patchGame({
              risk: Math.max(0, Math.min(100, cur.risk + risk)),
              flags: { ...cur.flags, [gigDoneFlag(g.id)]: true, ...(flag ? { [flag]: true } : {}) },
            });
            pushToast(`你婉拒了「${g.title}」。`, "info");
          }}
        />
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex gap-1.5">
            {CHIPS.map((c) => (
              <button
                key={c}
                onClick={() => setChip(c)}
                className={`px-3 py-1 rounded-full ${
                  chip === c ? "bg-[var(--accent)] text-white" : "bg-white text-[#4a5a85] border border-[#dbe6fb] hover:bg-[#eef4ff]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {shown.map((g) => {
              const isDone = done(g);
              const isOpen = open(g);
              return (
                <button
                  key={g.id}
                  disabled={!isOpen}
                  onClick={() => setOpenId(g.id)}
                  className={`w-full text-left rounded-2xl bg-white border border-[#e3ebfb] shadow-sm p-3 flex items-center gap-3 ${
                    isOpen ? "hover:shadow-md" : "opacity-55 cursor-not-allowed"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`px-2 rounded-full text-[10px] ${CAT_STYLE[g.category]}`}>{g.category}</span>
                      <span className="font-bold truncate">{g.title}</span>
                    </div>
                    <div className="text-[#6b7ba0] truncate">
                      {g.client}
                      {!isOpen && g.lock ? ` · 🔒 ${g.lock}` : ""}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold">{g.reward > 0 ? `NT$${g.reward.toLocaleString()}` : "—"}</div>
                    <div className={g.risk > 0 ? "text-[#d6453a]" : "text-[#1f9a58]"}>
                      {g.risk === 0 ? "風險 0" : `風險 ${g.risk > 0 ? "+" : ""}${g.risk}`}
                    </div>
                  </div>
                  {isDone && <span className="text-[#47c97a] text-base">✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function GigDetail({
  gig,
  done,
  available,
  onBack,
  onFinish,
  onDecline,
}: {
  gig: Gig;
  done: boolean;
  available: boolean;
  onBack: () => void;
  onFinish: (g: Gig, money: number, risk: number, flags: string[], note: string) => void;
  onDecline: (g: Gig, risk: number, flag?: string) => void;
}) {
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      <button onClick={onBack} className="text-[#3b6fd0] hover:underline">
        ‹ 返回案件列表
      </button>
      <div className="rounded-2xl bg-white border border-[#e3ebfb] shadow-sm p-4 space-y-2">
        <div className="flex items-center gap-2">
          <span className={`px-2 rounded-full text-[10px] ${CAT_STYLE[gig.category]}`}>{gig.category}</span>
          <span className="font-bold text-sm">{gig.title}</span>
        </div>
        <div className="text-[#6b7ba0]">委託人:{gig.client}</div>
        <p className="leading-relaxed text-[#35466d]">{gig.desc}</p>
        <div className="text-[#6b7ba0]">
          報酬 {gig.reward > 0 ? `NT$${gig.reward.toLocaleString()}` : "—"} · 風險 {gig.risk > 0 ? "+" : ""}
          {gig.risk}
        </div>
      </div>

      {done || result ? (
        <div className="rounded-2xl bg-[#e5f8ea] border border-[#9bd8ae] p-3 text-[#1f7a42] leading-relaxed">
          {result ?? "這件案子你已經處理過了。"}
        </div>
      ) : !available ? (
        <div className="rounded-2xl bg-[#eef1f8] p-3 text-[#6b7ba0]">🔒 {gig.lock}</div>
      ) : gig.kind === "choice" ? (
        <div className="rounded-2xl bg-white border border-[#e3ebfb] shadow-sm p-3 space-y-2">
          <div className="flex gap-2">
            <button
              onClick={() => {
                onFinish(gig, gig.reward, gig.risk, gig.flag ? [gig.flag] : [], gig.acceptText);
                setResult(gig.acceptText);
              }}
              className="px-4 py-1.5 rounded-full text-white bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0]"
            >
              {gig.acceptLabel}
            </button>
            <button
              onClick={() => {
                onDecline(gig, gig.declineRisk, gig.declineFlag);
                setResult(gig.declineText);
              }}
              className="px-4 py-1.5 rounded-full border border-[#9db8ea] bg-gradient-to-b from-white to-[#e3ecfb]"
            >
              {gig.declineLabel}
            </button>
          </div>
        </div>
      ) : !started ? (
        <button
          onClick={() => setStarted(true)}
          className="px-5 py-2 rounded-full text-white font-medium bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0]"
        >
          接下這件案子
        </button>
      ) : (
        <Quiz gig={gig} onPass={(full) => {
          const money = full ? gig.reward : Math.round(gig.reward * 0.6);
          onFinish(gig, money, gig.risk, [], "完成資安相關的正規案件。");
          setResult(`通過!報酬 NT$${money.toLocaleString()}${full ? "(全對,滿額)" : "(部分答對,打六折)"}。`);
        }} />
      )}
    </div>
  );
}

function Quiz({ gig, onPass }: { gig: QuizGig; onPass: (full: boolean) => void }) {
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [failed, setFailed] = useState(false);
  const total = gig.questions.length;
  const q = gig.questions[qi];

  function pick(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (q.options[i].correct) setCorrect((c) => c + 1);
  }

  function next() {
    if (qi + 1 < total) {
      setQi(qi + 1);
      setPicked(null);
      return;
    }
    if (correct >= gig.pass) onPass(correct === total);
    else setFailed(true);
  }

  if (failed) {
    return (
      <div className="rounded-2xl bg-[#fff3e0] border border-[#f5d68a] p-3 space-y-2 text-[#6b4a00]">
        <div>答對 {correct} / {total} 題,需要至少 {gig.pass} 題才算通過。</div>
        <button
          onClick={() => {
            setQi(0);
            setPicked(null);
            setCorrect(0);
            setFailed(false);
          }}
          className="px-4 py-1.5 rounded-full border border-[#e0b050] bg-white"
        >
          重新挑戰
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-[#e3ebfb] shadow-sm p-4 space-y-3">
      <div className="text-[#6b7ba0]">第 {qi + 1} / {total} 題</div>
      <div className="whitespace-pre-wrap leading-relaxed font-medium">{q.q}</div>
      {q.code && (
        <pre className="rounded-lg bg-[#1c2130] text-[#d8dbe6] p-3 overflow-x-auto text-[11px] leading-relaxed">{q.code}</pre>
      )}
      <div className="space-y-1.5">
        {q.options.map((o, i) => {
          const chosen = picked === i;
          const show = picked !== null;
          const style = !show
            ? "border-[#c9d8f5] hover:bg-[#eef4ff]"
            : o.correct
            ? "border-[#47c97a] bg-[#e5f8ea]"
            : chosen
            ? "border-[#e0745a] bg-[#ffece8]"
            : "border-[#e3ebfb] opacity-70";
          return (
            <button
              key={i}
              onClick={() => pick(i)}
              className={`w-full text-left px-3 py-2 rounded-xl border ${style}`}
            >
              {o.text}
              {show && (chosen || o.correct) && <div className="mt-1 text-[#4a5a85]">{o.explain}</div>}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <button
          onClick={next}
          className="px-4 py-1.5 rounded-full text-white bg-gradient-to-b from-[#6fb1ff] to-[#2f7be0]"
        >
          {qi + 1 < total ? "下一題" : "看結果"}
        </button>
      )}
    </div>
  );
}
