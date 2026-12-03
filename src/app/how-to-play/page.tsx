import SiteNav from "@/components/SiteNav";

const APPS = [
  { icon: "✉️", name: "郵件", desc: "任務、威脅信、同學和教授的信都從這裡來。" },
  { icon: "🌐", name: "Wave 瀏覽器", desc: "看教學文章、假新聞、論壇,找線索。" },
  { icon: "📝", name: "備忘錄", desc: "自己記筆記,之後會用到。" },
  { icon: "⌨️", name: "終端機", desc: "實際操作的地方,輸入指令跟目標互動。" },
  { icon: "🤖", name: "AI 助手", desc: "可以問問題,風險高的時候它會提醒你。" },
  { icon: "📁", name: "資料夾", desc: "存檔案,也可以把東西丟進垃圾桶。" },
  { icon: "🗑️", name: "垃圾桶", desc: "被刪掉的東西,可能藏著線索。" },
  { icon: "💰", name: "錢包", desc: "顯示你目前累積了多少錢。" },
];

export default function HowToPlayPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#0c0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12 space-y-6">
        <h1 className="text-2xl font-bold">玩法說明</h1>
        <p className="text-sm text-[#9aa0b0]">
          登入後你會看到一個模擬桌面,雙擊圖示開啟應用程式,視窗可以拖曳、縮小、關閉。
          隨故事進度,桌面上會解鎖新的應用程式。
        </p>
        <div className="grid grid-cols-2 gap-3">
          {APPS.map((a) => (
            <div
              key={a.name}
              className="flex items-start gap-3 p-3 rounded border border-[#2a2e38]"
            >
              <span className="text-2xl">{a.icon}</span>
              <div>
                <div className="text-sm font-medium">{a.name}</div>
                <div className="text-xs text-[#9aa0b0]">{a.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#5a5f6e]">
          左下角工作列的小圓點顏色代表目前的「風險值」:綠色安全、黃色要小心、紅色很危險。
        </p>
      </main>
    </div>
  );
}
