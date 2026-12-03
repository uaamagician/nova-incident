import SiteNav from "@/components/SiteNav";

export default function CreditsPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#0c0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12 space-y-4">
        <h1 className="text-2xl font-bold">關於這個作品</h1>
        <p className="text-sm text-[#c3c7d1] leading-relaxed">
          這是一份課程作業,風格參考了 Hypnospace Outlaw、Hacknet
          等「模擬桌面」類型的作品,圖示與畫面為自行設計繪製,非商業用途。
        </p>
        <p className="text-sm text-[#c3c7d1] leading-relaxed">
          遊戲中的「攻擊手法」僅作用於遊戲內建的虛構練習環境,
          不會、也不能對任何真實網站或系統產生影響。
        </p>
      </main>
    </div>
  );
}
