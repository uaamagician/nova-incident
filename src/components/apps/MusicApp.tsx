"use client";

import { useEffect, useRef, useState } from "react";
import { useDesktopStore } from "@/lib/store";

interface Track {
  id: string;
  title: string;
  artist: string;
  len: number; // seconds shown to the player
  list: "lofi" | "friend";
  color: string;
}

const TRACKS: Track[] = [
  { id: "t1", title: "Midnight Study", artist: "Lofi 小站", len: 184, list: "lofi", color: "from-[#ffc2e6] to-[#e260b4]" },
  { id: "t2", title: "Rainy Dorm", artist: "Lofi 小站", len: 203, list: "lofi", color: "from-[#b8e8ff] to-[#52b4ee]" },
  { id: "t3", title: "Debug Me Gently", artist: "Lofi 小站", len: 167, list: "lofi", color: "from-[#c9f0d4] to-[#47c97a]" },
  { id: "t4", title: "語彤的睡前清單", artist: "語彤推薦", len: 221, list: "friend", color: "from-[#ffe08a] to-[#f08a2e]" },
  { id: "t5", title: "一起走回宿舍", artist: "語彤推薦", len: 195, list: "friend", color: "from-[#e3d4ff] to-[#8e6ae0]" },
];

// real seconds a track takes to "play" in the game — much shorter than its label
const PLAY_SECONDS = 12;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function MusicApp() {
  const game = useDesktopStore((s) => s.game);
  const [list, setList] = useState<"lofi" | "friend">("lofi");
  const [current, setCurrent] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0); // 0..1
  const posRef = useRef(0);

  const friendOpen = game.flags.friend_warm === true;
  const tracks = TRACKS.filter((t) => t.list === list);
  const track = TRACKS.find((t) => t.id === current) ?? null;

  useEffect(() => {
    if (!playing || !current) return;
    const tr = TRACKS.find((t) => t.id === current);
    if (!tr) return;
    const timer = setInterval(() => {
      posRef.current = Math.min(1, posRef.current + 0.25 / PLAY_SECONDS);
      setPos(posRef.current);
      if (posRef.current < 1) return;
      clearInterval(timer);
      const g = useDesktopStore.getState().game;
      const key = `music_${tr.id}`;
      if (!g.flags[key]) {
        useDesktopStore.getState().patchGame({ flags: { ...g.flags, [key]: true }, risk: Math.max(0, g.risk - 1) });
        useDesktopStore.getState().pushToast(`聽完《${tr.title}》,心情放鬆了一點。(風險 -1)`, "good");
      }
      const next = TRACKS[TRACKS.findIndex((t) => t.id === tr.id) + 1];
      if (next && (next.list === tr.list || friendOpen)) {
        posRef.current = 0;
        setPos(0);
        setCurrent(next.id);
      } else {
        setPlaying(false);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [playing, current, friendOpen]);

  function play(t: Track) {
    if (t.id === current) {
      setPlaying((p) => !p);
      return;
    }
    posRef.current = 0;
    setCurrent(t.id);
    setPos(0);
    setPlaying(true);
  }

  const done = (t: Track) => game.flags[`music_${t.id}`] === true;

  return (
    <div className="h-full flex flex-col bg-[#fff5fa] text-[#4a2a3d] text-xs">
      <div className="flex gap-1.5 px-3 py-2 bg-[#ffe3f0] border-b border-[#f6c9de]">
        <button
          onClick={() => setList("lofi")}
          className={`px-4 py-1.5 rounded-full ${list === "lofi" ? "bg-[#e260b4] text-white" : "text-[#a04a7c] hover:bg-white/70"}`}
        >
          Lofi 電台
        </button>
        <button
          onClick={() => friendOpen && setList("friend")}
          className={`px-4 py-1.5 rounded-full ${
            list === "friend" ? "bg-[#e260b4] text-white" : friendOpen ? "text-[#a04a7c] hover:bg-white/70" : "text-[#c9a3b8] cursor-not-allowed"
          }`}
          title={friendOpen ? "" : "跟語彤聊開之後會出現"}
        >
          {friendOpen ? "朋友推薦" : "🔒 朋友推薦"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {tracks.map((t) => {
          const active = t.id === current;
          return (
            <button
              key={t.id}
              onClick={() => play(t)}
              className={`w-full flex items-center gap-3 rounded-2xl p-2.5 text-left border ${
                active ? "bg-white border-[#f0a9cf] shadow-sm" : "bg-white/60 border-transparent hover:bg-white"
              }`}
            >
              <span className={`w-10 h-10 rounded-xl bg-gradient-to-b ${t.color} flex items-center justify-center text-white text-base`}>
                {active && playing ? "❚❚" : "▶"}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-bold truncate">{t.title}</span>
                <span className="block text-[#a07a90]">{t.artist}</span>
              </span>
              {done(t) && <span className="text-[#47c97a]">✓</span>}
              <span className="text-[#a07a90] tabular-nums">{fmt(t.len)}</span>
            </button>
          );
        })}
      </div>

      <div className="px-4 py-3 bg-white border-t border-[#f6c9de]">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-bold truncate">{track ? track.title : "選一首歌開始播放"}</span>
          <span className="text-[#a07a90] tabular-nums">
            {track ? `${fmt(track.len * pos)} / ${fmt(track.len)}` : "—"}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-[#fde0ee] overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-[#ff9ccf] to-[#e260b4]" style={{ width: `${pos * 100}%` }} />
        </div>
        <div className="mt-1.5 text-[#c9a3b8]">每首歌第一次聽完,心情會好一點點。</div>
      </div>
    </div>
  );
}
