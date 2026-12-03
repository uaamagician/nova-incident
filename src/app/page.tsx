import Link from "next/link";
import SiteNav from "@/components/SiteNav";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col bg-[#0c0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-16 flex flex-col items-center text-center gap-6">
        <h1 className="text-4xl font-bold">NOVA 事件</h1>
        <p className="text-[#9aa0b0] max-w-xl">
          一個數位科技設計系學生,某天在瀏覽器上看到一篇教學部落格開始的故事。
          登入後,你會接手他的電腦——信箱、瀏覽器、筆記、終端機都在桌面上。
          你怎麼用它們,決定了故事怎麼走。
        </p>
        <div className="flex gap-3">
          <Link
            href="/play"
            className="px-5 py-2.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
          >
            開始遊戲
          </Link>
          <Link
            href="/story"
            className="px-5 py-2.5 rounded border border-[#3a3f4b] hover:bg-[#1b1e27]"
          >
            了解故事背景
          </Link>
        </div>
      </main>
      <footer className="text-center text-xs text-[#5a5f6e] py-6">
        本作品僅供教學與課程作業使用,劇情與系統皆為虛構。
      </footer>
    </div>
  );
}
