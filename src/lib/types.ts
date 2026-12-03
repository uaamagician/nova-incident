export type AppId =
  | "mail"
  | "browser"
  | "notes"
  | "terminal"
  | "assistant"
  | "folder"
  | "trash"
  | "wallet";

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
}

export interface GameState {
  chapter: number;
  risk: number;
  money: number;
  unlockedApps: AppId[];
  flags: Record<string, boolean>;
  readMail: string[];
  notes: string;
  trashItems: string[];
  updatedAt: number;
}

export const DEFAULT_GAME_STATE: GameState = {
  chapter: 1,
  risk: 0,
  money: 0,
  unlockedApps: ["mail", "browser", "terminal", "assistant"],
  flags: {},
  readMail: [],
  notes: "",
  trashItems: [],
  updatedAt: Date.now(),
};

export const APP_META: Record<AppId, { label: string; icon: string }> = {
  mail: { label: "郵件", icon: "✉️" },
  browser: { label: "Wave 瀏覽器", icon: "🌐" },
  notes: { label: "備忘錄", icon: "📝" },
  terminal: { label: "終端機", icon: "⌨️" },
  assistant: { label: "AI 助手", icon: "🤖" },
  folder: { label: "資料夾", icon: "📁" },
  trash: { label: "垃圾桶", icon: "🗑️" },
  wallet: { label: "錢包", icon: "💰" },
};
