import SiteNav from "@/components/SiteNav";
import AppIcon from "@/components/AppIcon";
import { AppId } from "@/lib/types";

const APPS: { id: AppId; name: string; desc: string }[] = [
  { id: "mail", name: "郵件", desc: "任務、威脅信、同學和教授的信都從這裡來。" },
  { id: "browser", name: "Wave 瀏覽器", desc: "看教學文章、假新聞、論壇,找線索。" },
  { id: "notes", name: "備忘錄", desc: "自己記筆記,之後會用到。" },
  { id: "terminal", name: "終端機", desc: "實際操作的地方,輸入指令跟目標互動;輸入到一半按 Tab 可以自動補完。" },
  { id: "assistant", name: "AI 助手", desc: "可以問問題,風險高的時候它會提醒你。" },
  { id: "folder", name: "資料夾", desc: "存檔案,也可以把東西丟進垃圾桶。" },
  { id: "trash", name: "垃圾桶", desc: "被刪掉的東西,可能藏著線索。" },
  { id: "wallet", name: "錢包", desc: "顯示你目前累積了多少錢。" },
  { id: "settings", name: "設定", desc: "存檔、讀檔、匯出/匯入存檔檔案,或重新開始遊戲。遊戲也會自動存檔。" },
];

export default function HowToPlayPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#0b0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-16 flex flex-col gap-8">
        <h1 className="font-mono text-2xl font-semibold border-l-2 border-[#3ddc97]/50 pl-4">
          玩法說明
        </h1>

        <p className="pl-4 text-sm leading-7 text-[#9aa0b0] max-w-[62ch]">
          登入後你會看到一個模擬桌面,雙擊圖示開啟應用程式,視窗跟圖示都可以拖曳,
          也可以縮小、關閉。隨故事進度,桌面上會解鎖新的應用程式。
        </p>

        <div className="pl-4">
          <div className="font-mono text-xs text-[#5a5f6e] mb-2">desktop · 8 apps</div>
          <div className="flex flex-col divide-y divide-[#1a1d26] border-t border-b border-[#1a1d26]">
            {APPS.map((a) => (
              <div key={a.id} className="flex items-center gap-4 py-3">
                <span className="w-8 h-8 shrink-0 rounded border border-[#2a2e38] flex items-center justify-center text-[#9fe8c7]">
                  <AppIcon id={a.id} className="w-4 h-4" />
                </span>
                <span className="font-mono text-sm w-28 shrink-0 text-[#d8dbe6]">{a.name}</span>
                <span className="text-sm text-[#7a8094]">{a.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="pl-4 text-xs text-[#5a5f6e] font-mono">
          工作列右側的小圓點是目前的風險值:綠色安全、黃色要小心、紅色很危險。
        </p>
      </main>
    </div>
  );
}
