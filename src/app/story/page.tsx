import SiteNav from "@/components/SiteNav";

export default function StoryPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#0c0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12 space-y-6">
        <h1 className="text-2xl font-bold">故事背景</h1>
        <p className="text-sm leading-relaxed text-[#c3c7d1]">
          主角是數位科技設計系的學生,一次無意間在瀏覽器上看到一篇講網站安全的教學部落格,
          好奇心讓他開始在練習靶場上動手試試看。
        </p>
        <p className="text-sm leading-relaxed text-[#c3c7d1]">
          故事不是一關一關排隊走的,而是好幾條線同時進行——學業、好奇心驅動的學習、
          後來出現的賺錢機會、以及一封讓一切變得不一樣的匿名信。你在桌面上做的每個選擇,
          都會影響事情最後走向哪裡。
        </p>
        <p className="text-sm leading-relaxed text-[#9aa0b0]">
          （劇情內容仍在撰寫中,這個頁面會隨著故事完成持續補上。）
        </p>
      </main>
    </div>
  );
}
