import { create } from "zustand";
import { AppId, DEFAULT_GAME_STATE, GameState, WindowState } from "./types";

let zCounter = 1;

interface DesktopStore {
  windows: WindowState[];
  game: GameState;
  uid: string | null;
  loaded: boolean;
  iconPositions: Partial<Record<AppId, { x: number; y: number }>>;

  setUid: (uid: string | null) => void;
  setGame: (g: GameState) => void;
  setLoaded: (v: boolean) => void;
  patchGame: (patch: Partial<GameState>) => void;
  moveIcon: (id: AppId, x: number, y: number) => void;

  openApp: (appId: AppId) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  minimizeWindow: (id: string) => void;
}

export const useDesktopStore = create<DesktopStore>((set, get) => ({
  windows: [],
  game: DEFAULT_GAME_STATE,
  uid: null,
  loaded: false,
  iconPositions: {},

  setUid: (uid) => set({ uid }),
  setGame: (g) => set({ game: g }),
  setLoaded: (v) => set({ loaded: v }),
  patchGame: (patch) =>
    set((s) => ({ game: { ...s.game, ...patch, updatedAt: Date.now() } })),
  moveIcon: (id, x, y) =>
    set((s) => ({ iconPositions: { ...s.iconPositions, [id]: { x, y } } })),

  openApp: (appId) => {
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
}));
