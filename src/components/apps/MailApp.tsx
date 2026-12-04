"use client";

import { useState } from "react";
import { useDesktopStore } from "@/lib/store";
import { MailTag, ReplyOption, visibleMails } from "@/lib/story";

const TAG_STYLE: Record<MailTag, string> = {
  系統: "bg-slate-500/20 text-slate-300",
  學業: "bg-sky-500/20 text-sky-300",
  人際: "bg-pink-500/20 text-pink-300",
  委託: "bg-amber-500/20 text-amber-300",
  調查: "bg-violet-500/20 text-violet-300",
  道德: "bg-emerald-500/20 text-emerald-300",
  結局: "bg-red-500/20 text-red-300",
};

export default function MailApp() {
  const game = useDesktopStore((s) => s.game);
  const patchGame = useDesktopStore((s) => s.patchGame);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<MailTag | "全部">("全部");

  const { readMail, flags } = game;
  const mails = visibleMails(game);
  const shown = filter === "全部" ? mails : mails.filter((m) => m.tag === filter);
  const tags = ["全部", ...Array.from(new Set(mails.map((m) => m.tag)))] as (MailTag | "全部")[];
  const unread = mails.filter((m) => !readMail.includes(m.id)).length;

  function openMail(id: string) {
    setOpenId(id);
    if (!readMail.includes(id)) patchGame({ readMail: [...readMail, id] });
  }

  function chooseReply(mailId: string, option: ReplyOption) {
    const key = `reply_${mailId}_${option.id}`;
    if (flags[key]) return;
    const fx = option.effect;
    const now = new Date().getTime();
    const newFlags = { ...flags, [key]: true };
    fx?.flags?.forEach((f) => (newFlags[f] = true));
    patchGame({
      flags: newFlags,
      risk: Math.max(0, Math.min(100, game.risk + (fx?.risk ?? 0))),
      money: game.money + (fx?.money ?? 0),
      transactions: fx?.transaction
        ? [
            ...game.transactions,
            { label: fx.transaction.label, detail: fx.transaction.detail, amount: fx.money ?? 0, at: now },
          ]
        : game.transactions,
      unlockedApps:
        fx?.money && !game.unlockedApps.includes("wallet")
          ? [...game.unlockedApps, "wallet"]
          : game.unlockedApps,
    });
  }

  const current = mails.find((m) => m.id === openId);
  const chosenReply = current?.replyOptions?.find((o) => flags[`reply_${current.id}_${o.id}`]);

  return (
    <div className="flex h-full text-sm">
      <div className="w-48 border-r border-[#2a2e38] flex flex-col">
        <div className="px-3 py-2 border-b border-[#2a2e38] text-[10px] text-[#7a8094] flex items-center justify-between">
          <span>收件匣</span>
          <span>{unread > 0 ? `${unread} 封未讀` : "全部已讀"}</span>
        </div>
        <div className="flex flex-wrap gap-1 px-2 py-1.5 border-b border-[#2a2e38]">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-1.5 py-0.5 rounded text-[10px] ${
                filter === t ? "bg-white/15 text-[#e6e8ef]" : "text-[#7a8094] hover:bg-white/5"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          {[...shown].reverse().map((m) => (
            <button
              key={m.id}
              onClick={() => openMail(m.id)}
              className={`block w-full text-left px-3 py-2 border-b border-[#2a2e38] ${
                openId === m.id ? "bg-[#2d323f]" : "hover:bg-white/5"
              }`}
            >
              <div className="flex items-center gap-1.5">
                {!readMail.includes(m.id) && <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />}
                <span className={`truncate text-xs ${readMail.includes(m.id) ? "text-[#9aa0b0]" : "text-[#e6e8ef]"}`}>
                  {m.subject}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className={`px-1 rounded text-[9px] ${TAG_STYLE[m.tag]}`}>{m.tag}</span>
                <span className="truncate text-[10px] text-[#6b7180]">{m.from}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 p-4 overflow-y-auto">
        {current ? (
          <div key={current.id} className="vins-slide-in">
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-1.5 py-0.5 rounded text-[10px] ${TAG_STYLE[current.tag]}`}>{current.tag}</span>
              <span className="text-xs text-[#9aa0b0]">來自:{current.from}</span>
            </div>
            <div className="font-medium mb-3 text-base">{current.subject}</div>
            <p className="leading-relaxed whitespace-pre-wrap text-[#c3c7d1]">{current.body}</p>
            {current.replyOptions && (
              <div className="mt-4 border-t border-[#2a2e38] pt-3">
                {chosenReply ? (
                  <div className="flex flex-col gap-2">
                    <div className="self-end max-w-[80%] ml-auto bg-sky-700/50 rounded-lg px-3 py-2 text-xs">
                      {chosenReply.label}
                    </div>
                    <div className="self-start max-w-[80%] bg-[#2d323f] rounded-lg px-3 py-2 text-xs text-[#c3c7d1] whitespace-pre-wrap">
                      {chosenReply.response}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <div className="text-[#9aa0b0] text-xs mb-1">回覆:(選擇後無法更改)</div>
                    {current.replyOptions.map((o) => (
                      <button
                        key={o.id}
                        onClick={() => chooseReply(current.id, o)}
                        className="text-left text-xs px-2.5 py-1.5 rounded border border-[#3a3f4b] hover:bg-white/5"
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-[#6b7180] gap-1">
            <div className="text-2xl">✉</div>
            <div className="text-xs">選一封信來看</div>
          </div>
        )}
      </div>
    </div>
  );
}
