"use client";

import { useEffect, useRef } from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { useDesktopStore } from "./store";
import { DEFAULT_GAME_STATE } from "./types";

export function useGameSave() {
  const setUid = useDesktopStore((s) => s.setUid);
  const setGame = useDesktopStore((s) => s.setGame);
  const setLoaded = useDesktopStore((s) => s.setLoaded);
  const game = useDesktopStore((s) => s.game);
  const uid = useDesktopStore((s) => s.uid);
  const loaded = useDesktopStore((s) => s.loaded);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // sign in + load
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        try {
          await signInAnonymously(auth);
        } catch (e) {
          console.error("anonymous sign-in failed", e);
        }
        return;
      }
      setUid(user.uid);
      const ref = doc(db, "gameStates", user.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setGame({ ...DEFAULT_GAME_STATE, ...(snap.data() as any) });
      } else {
        await setDoc(ref, DEFAULT_GAME_STATE);
        setGame(DEFAULT_GAME_STATE);
      }
      setLoaded(true);
    });
    return () => unsub();
  }, [setUid, setGame, setLoaded]);

  // autosave (debounced) whenever game state changes
  useEffect(() => {
    if (!loaded || !uid) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      const ref = doc(db, "gameStates", uid);
      setDoc(ref, game).catch((e) => console.error("save failed", e));
    }, 600);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [game, uid, loaded]);
}
