import Link from "next/link";

const LINKS = [
  { href: "/", label: "首頁" },
  { href: "/story", label: "故事" },
  { href: "/how-to-play", label: "玩法說明" },
  { href: "/credits", label: "關於" },
];

export default function SiteNav() {
  return (
    <header className="w-full border-b border-[#2a2e38] bg-[#0c0d12]">
      <nav className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
        <Link href="/" className="text-[#d8dbe6] font-semibold tracking-wide">
          NOVA 事件
        </Link>
        <div className="flex items-center gap-4 text-sm text-[#9aa0b0]">
          {LINKS.slice(1).map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-[#d8dbe6]">
              {l.label}
            </Link>
          ))}
          <Link
            href="/play"
            className="px-3 py-1.5 rounded bg-emerald-600 text-white hover:bg-emerald-500"
          >
            開始遊戲
          </Link>
        </div>
      </nav>
    </header>
  );
}
