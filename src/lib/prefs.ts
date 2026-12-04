export type WallpaperId = "chiikawa" | "bliss" | "sunset" | "night" | "sakura" | "custom";
export type ThemeId = "blue" | "green" | "pink" | "purple" | "orange" | "graphite";

export interface Prefs {
  wallpaper: WallpaperId;
  customWallpaper: string | null;
  wallpaperRev?: number;
  theme: ThemeId;
  browserHome: string;
  browserDark: boolean;
  showBookmarks: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  wallpaper: "chiikawa",
  customWallpaper: null,
  wallpaperRev: 2,
  theme: "blue",
  browserHome: "wave://home",
  browserDark: false,
  showBookmarks: true,
};

export const WALLPAPER_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/wallpapers/chiikawa.jpg`;

export const WALLPAPERS: { id: WallpaperId; label: string }[] = [
  { id: "chiikawa", label: "泳池時光" },
  { id: "bliss", label: "晴空草坡" },
  { id: "sunset", label: "夕陽小丘" },
  { id: "night", label: "星夜" },
  { id: "sakura", label: "櫻花季" },
];

interface ThemeDef {
  label: string;
  swatch: string;
  vars: Record<string, string>;
}

function theme(label: string, swatch: string, top: string, mid: string, bot: string, border: string, soft: string, start: string): ThemeDef {
  return {
    label,
    swatch,
    vars: {
      "--win-top": top,
      "--win-mid": mid,
      "--win-bot": bot,
      "--win-border": border,
      "--win-soft": soft,
      "--task-top": top,
      "--task-mid": mid,
      "--task-bot": bot,
      "--start-top": start,
      "--accent": mid,
    },
  };
}

export const THEMES: Record<ThemeId, ThemeDef> = {
  blue: theme("經典藍", "#2f74ea", "#5a9bff", "#2f74ea", "#2160d6", "#2a64d8", "#a9c4f2", "#5fd35a"),
  green: theme("清新綠", "#3aa55a", "#7fdc8f", "#3aa55a", "#2a8a47", "#2f8f4c", "#b6e3c0", "#ffb54d"),
  pink: theme("蜜桃粉", "#ec6fa0", "#ffa6c8", "#ec6fa0", "#d4508a", "#d4508a", "#f5c4d8", "#7ac7ff"),
  purple: theme("葡萄紫", "#8a63e0", "#b79cff", "#8a63e0", "#6e47c4", "#6e47c4", "#d3c4f5", "#5fd35a"),
  orange: theme("暖陽橘", "#f08a2e", "#ffbd6e", "#f08a2e", "#d56d14", "#d56d14", "#f7d3aa", "#5fb4ff"),
  graphite: theme("石墨灰", "#5d6676", "#8a93a5", "#5d6676", "#454d5b", "#454d5b", "#c3c9d4", "#5fd35a"),
};

const KEY = "vins-os:prefs";

export function loadPrefs(): Prefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFS;
    const stored = JSON.parse(raw) as Partial<Prefs>;
    const merged = { ...DEFAULT_PREFS, ...stored };
    // one-time switch of everyone's wallpaper to the new default
    if (stored.wallpaperRev !== DEFAULT_PREFS.wallpaperRev) {
      merged.wallpaper = "chiikawa";
      merged.wallpaperRev = DEFAULT_PREFS.wallpaperRev;
    }
    return merged;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(p: Prefs): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

// Downscale a user-picked image so it fits comfortably in localStorage.
export function imageToDataUrl(file: File, maxW = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });
}
