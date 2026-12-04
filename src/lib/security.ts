import type { GameState } from "./types";

export const hasApp = (g: GameState, id: string) => g.unlockedApps.includes(id as never);

// real-time protection is on whenever the antivirus is installed, unless the player switched it off
export const avActive = (g: GameState) => hasApp(g, "antivirus") && g.flags.av_realtime_off !== true;

export interface Threat {
  id: "q_phish" | "q_helper";
  file: string;
  kind: string;
  detail: string;
}

export function activeThreats(g: GameState): Threat[] {
  const out: Threat[] = [];
  if (g.flags.dl_phish && !g.flags.q_phish) {
    out.push({
      id: "q_phish",
      file: "帳號驗證.exe",
      kind: "釣魚程式",
      detail: "偽裝成學校帳號驗證的程式,會竊取登入資訊與帳戶資料。",
    });
  }
  if (g.flags.zip_extracted && !g.flags.q_helper) {
    out.push({
      id: "q_helper",
      file: "setup_helper.exe",
      kind: "木馬程式",
      detail: "藏在工具包裡的後門程式,執行後會在背景偷偷外傳資料。",
    });
  }
  return out;
}
