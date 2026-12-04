"use client";

import { useEffect } from "react";
import { TRACKS, lofi, useMusic } from "@/lib/music";

// Invisible: keeps the music going (and the progress ticking) even when the
// player window is closed, like a real desktop player.
export default function MusicEngine() {
  const current = useMusic((s) => s.current);
  const playing = useMusic((s) => s.playing);
  const volume = useMusic((s) => s.volume);

  useEffect(() => {
    const tr = TRACKS.find((t) => t.id === current);
    if (playing && tr) lofi.start(tr.spec);
    else lofi.stop();
    return () => lofi.stop();
  }, [current, playing]);

  useEffect(() => {
    lofi.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => useMusic.getState().tick(0.25), 250);
    return () => clearInterval(id);
  }, [playing]);

  return null;
}
