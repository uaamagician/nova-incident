"use client";

import { useDesktopStore } from "@/lib/store";

export default function NotesApp() {
  const notes = useDesktopStore((s) => s.game.notes);
  const patchGame = useDesktopStore((s) => s.patchGame);

  return (
    <textarea
      value={notes}
      onChange={(e) => patchGame({ notes: e.target.value })}
      placeholder="在這裡記下你的想法、線索、待辦..."
      className="w-full h-full p-3 bg-[#14161d] text-sm resize-none outline-none"
    />
  );
}
