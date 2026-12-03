import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import BootLine from "@/components/BootLine";

const THREADS = [
  { label: "學業", note: "交報告、小組作業,日常還是要過" },
  { label: "好奇", note: "部落格教學,從看懂原理開始" },
  { label: "賺錢", note: "有人開始願意付錢請你動手" },
  { label: "調查", note: "錢的另一頭,到底是誰" },
  { label: "人際", note: "朋友、教授,各自看到不同的你" },
];

export default function Home() {
  return (
    <div className="flex-1 flex flex-col bg-[#0b0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-20 flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <BootLine text="vins-os login: ready. loading session..." />
          <h1 className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight border-l-2 border-[#3ddc97]/50 pl-4">
            VINS_OS
          </h1>
          <p className="text-[#9aa0b0] max-w-xl leading-relaxed pl-4">
            一個數位科技設計系學生,某天在瀏覽器上看到一篇教學部落格開始的故事。
            登入後,你會接手他的電腦——信箱、瀏覽器、筆記、終端機都在桌面上。
            你怎麼用它們,決定了故事怎麼走。
          </p>
          <div className="flex items-center gap-5 pl-4 pt-2">
            <Link
              href="/play"
              className="px-5 py-2.5 rounded-sm bg-[#3ddc97] text-[#0b0d12] font-mono text-sm font-medium hover:bg-[#5de8ac]"
            >
              開始遊戲
            </Link>
            <Link href="/story" className="text-sm text-[#9aa0b0] hover:text-[#d8dbe6] underline underline-offset-4 decoration-[#2a2e38]">
              了解故事背景
            </Link>
          </div>
        </div>

        <div className="border-t border-[#1f232c] pt-6">
          <div className="font-mono text-xs text-[#5a5f6e] mb-3">同時進行的故事線</div>
          <div className="flex flex-col divide-y divide-[#1a1d26]">
            {THREADS.map((t) => (
              <div key={t.label} className="flex items-baseline gap-4 py-2.5">
                <span className="font-mono text-sm text-[#d8dbe6] w-12 shrink-0">{t.label}</span>
                <span className="text-sm text-[#7a8094]">{t.note}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
      <footer className="text-center text-xs text-[#5a5f6e] py-6 font-mono">
        本作品僅供教學與課程作業使用,劇情與系統皆為虛構。
      </footer>
    </div>
  );
}
