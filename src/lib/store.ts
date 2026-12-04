import { create } from "zustand";
import { AppId, DEFAULT_GAME_STATE, GameState, WindowState } from "./types";
import { Prefs, loadPrefs, savePrefs } from "./prefs";

let zCounter = 1;
let toastSeq = 1;

export interface Toast {
  id: number;
  text: string;
  kind: "info" | "good" | "warn" | "bad";
}

interface DesktopStore {
  windows: WindowState[];
  game: GameState;
  uid: string | null;
  loaded: boolean;
  iconPositions: Partial<Record<AppId, { x: number; y: number }>>;
  appArgs: Partial<Record<AppId, string>>;
  toasts: Toast[];
  pushToast: (text: string, kind?: Toast["kind"]) => void;
  dismissToast: (id: number) => void;
  prefs: Prefs;
  setPrefs: (patch: Partial<Prefs>) => void;

  setUid: (uid: string | null) => void;
  setGame: (g: GameState) => void;
  setLoaded: (v: boolean) => void;
  patchGame: (patch: Partial<GameState>) => void;
  moveIcon: (id: AppId, x: number, y: number) => void;

  openApp: (appId: AppId, arg?: string) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  minimizeWindow: (id: string) => void;
  resizeWindow: (id: string, x: number, y: number, width: number, height: number) => void;
  toggleMaximize: (id: string) => void;
}

export const useDesktopStore = create<DesktopStore>((set, get) => ({
  windows: [],
  game: DEFAULT_GAME_STATE,
  uid: null,
  loaded: false,
  iconPositions: {},
  appArgs: {},
  toasts: [],
  pushToast: (text, kind = "info") =>
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id: toastSeq++, text, kind }] })),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  prefs: loadPrefs(),
  setPrefs: (patch) =>
    set((s) => {
      const prefs = { ...s.prefs, ...patch };
      savePrefs(prefs);
      return { prefs };
    }),

  setUid: (uid) => set({ uid }),
  setGame: (g) => set({ game: g }),
  setLoaded: (v) => set({ loaded: v }),
  patchGame: (patch) =>
    set((s) => ({ game: { ...s.game, ...patch, updatedAt: Date.now() } })),
  moveIcon: (id, x, y) =>
    set((s) => ({ iconPositions: { ...s.iconPositions, [id]: { x, y } } })),

  openApp: (appId, arg) => {
    if (arg !== undefined) set((s) => ({ appArgs: { ...s.appArgs, [appId]: arg } }));
    const existing = get().windows.find((w) => w.appId === appId);
    if (existing) {
      set((s) => ({
        windows: s.windows.map((w) =>
          w.id === existing.id
            ? { ...w, minimized: false, zIndex: ++zCounter }
            : w
        ),
      }));
      return;
    }
    const offset = get().windows.length * 24;
    const id = `${appId}-${Date.now()}`;
    const newWin: WindowState = {
      id,
      appId,
      title: appId,
      x: 80 + offset,
      y: 60 + offset,
      width: 600,
      height: 430,
      zIndex: ++zCounter,
      minimized: false,
    };
    set((s) => ({ windows: [...s.windows, newWin] }));
  },

  closeWindow: (id) =>
    set((s) => ({ windows: s.windows.filter((w) => w.id !== id) })),

  focusWindow: (id) =>
    set((s) => ({
      windows: s.windows.map((w) =>
        w.id === id ? { ...w, zIndex: ++zCounter, minimized: false } : w
      ),
    })),

  moveWindow: (id, x, y) =>
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, x, y } : w)),
    })),

  minimizeWindow: (id) =>
    set((s) => ({
      windows: s.windows.map((w) =>
        w.id === id ? { ...w, minimized: true } : w
      ),
    })),

  resizeWindow: (id, x, y, width, height) =>
    set((s) => ({
      windows: s.windows.map((w) =>
        w.id === id ? { ...w, x, y, width, height, restore: undefined } : w
      ),
    })),

  toggleMaximize: (id) =>
    set((s) => ({
      windows: s.windows.map((w) => {
        if (w.id !== id) return w;
        if (w.restore) {
          return { ...w, ...w.restore, restore: undefined };
        }
        return {
          ...w,
          restore: { x: w.x, y: w.y, width: w.width, height: w.height },
          x: 0,
          y: 0,
          width: window.innerWidth,
          height: window.innerHeight - 44,
        };
      }),
    })),
}));
