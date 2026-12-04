import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import { KNOWLEDGE } from "@/lib/knowledge";

export const metadata = { title: "先備知識 · VINS_OS" };

function Section({ no, title, children }: { no: string; title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-mono text-lg font-semibold border-l-2 border-[#3ddc97]/50 pl-4">
        <span className="text-[#3ddc97] mr-2">{no}</span>
        {title}
      </h2>
      <div className="pl-4 text-sm leading-7 text-[#9aa0b0] max-w-[64ch] flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Code({ children }: { children: string }) {
  return (
    <pre className="font-mono text-xs leading-6 bg-[#11141b] border border-[#1f232c] rounded px-4 py-3 overflow-x-auto text-[#cfd3e0]">
      {children}
    </pre>
  );
}

const GLOSSARY: [string, string][] = [
  ["SQL", "跟資料庫「說話」用的語言,例如查詢、新增、修改資料。"],
  ["SQL 注入", "程式把使用者輸入直接拼進查詢,導致輸入變成指令的一部分的設計缺陷。這是「漏洞類型」的名字,防禦方法很明確。"],
  ["參數化查詢", "把「查詢的結構」和「使用者給的值」分開送給資料庫,值永遠只會被當成資料。是防注入最核心的做法。"],
  ["雜湊 / 加鹽", "密碼不該明文存放,而是存「單向運算後的結果」,並混入隨機的鹽,讓相同密碼不會得到相同結果。"],
  ["最小權限", "每個帳號、程式只拿到完成工作所需的最少權限。就算出問題,損害也被限制在小範圍。"],
  ["滲透測試", "取得書面授權後,模擬攻擊者檢查系統弱點,並交出報告的工作。有授權才叫測試。"],
  ["漏洞賞金", "企業公開邀請外部研究者在規範內找漏洞,找到並通報會得到獎金。要先讀規範,範圍外的不能碰。"],
  ["負責任揭露", "發現漏洞後,先私下通知擁有者並給他修補時間,而不是公開或利用它。"],
  ["釣魚", "偽裝成可信來源,誘騙你點連結、開附件或輸入密碼的手法。遊戲裡的假校方信就是例子。"],
  ["社交工程", "利用人的信任、急迫感與好奇心而不是技術漏洞來達成目的。"],
];

export default function LearnPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#0b0d12] text-[#d8dbe6]">
      <SiteNav />
      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-16 flex flex-col gap-12">
        <div className="flex flex-col gap-3">
          <h1 className="font-mono text-2xl font-semibold border-l-2 border-[#3ddc97]/50 pl-4">先備知識</h1>
          <p className="pl-4 text-sm leading-7 text-[#9aa0b0] max-w-[62ch]">
            不用先會寫程式也能玩。但如果你想知道「遊戲裡的事在現實是怎麼回事」,花十分鐘讀完這頁,
            之後看信件、講義和終端機提示會輕鬆很多。內容以觀念和防禦為主。
          </p>
        </div>

        <Section no="00" title="先講規則">
          <p>
            這個遊戲裡所有「入侵」都只發生在你瀏覽器裡的一個假資料庫,不會連到任何真實網站。
            但現實中的規則完全不同:沒有擁有者的授權,就不能測試別人的系統。細節見下面的「授權與法律」。
          </p>
          <p>
            下面每一張知識卡,在遊戲裡的桌面「知識庫」也有,而且會隨著你讀講義、做案件、經歷事件逐張解鎖。
            這裡是全部攤開的版本,想要邊玩邊學可以先不要看。
          </p>
        </Section>

        {KNOWLEDGE.map((c, i) => (
          <Section key={c.id} no={String(i + 1).padStart(2, "0")} title={c.title}>
            {c.body.map((t, k) => (
              <p key={k}>{t}</p>
            ))}
            {c.code && <Code>{c.code}</Code>}
            {c.list && (
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                {c.list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
            <p className="font-mono text-[11px] text-[#5a5f6e]">
              [{c.tag}]{c.hint ? ` 遊戲內解鎖:${c.hint}` : " 遊戲內:一開始就有"}
            </p>
          </Section>
        ))}

        <Section no="ex" title="遊戲操作先備">
          <ul className="list-disc pl-5 flex flex-col gap-1.5">
            <li>
              終端機指令:<code className="font-mono text-[#9fe8c7]">help</code>、
              <code className="font-mono text-[#9fe8c7]">status</code>、
              <code className="font-mono text-[#9fe8c7]">connect &lt;目標&gt;</code>、
              <code className="font-mono text-[#9fe8c7]">login</code>、
              <code className="font-mono text-[#9fe8c7]">search &lt;關鍵字&gt;</code>。
              輸入時上方會出現建議列,按 Tab 補完、↑↓ 選擇。
            </li>
            <li>卡關時的順序:瀏覽器的講義與部落格 → 終端機的分級提示(多失敗幾次會更明確)→ AI 助手。</li>
            <li>右上角的色條代表你目前的處境,越偏紅越容易被注意到;聽歌、回信關心朋友、做審查或教學類案件可以讓它降下來。</li>
            <li>遊戲會自動存檔。左下角開始選單 →「關機」會存檔後回到主選單,下次按「繼續遊戲」接著玩。</li>
          </ul>
        </Section>

        <Section no="ex" title="名詞表">
          <div className="flex flex-col divide-y divide-[#1a1d26] border-t border-b border-[#1a1d26]">
            {GLOSSARY.map(([k, v]) => (
              <div key={k} className="flex gap-4 py-3">
                <span className="font-mono text-sm w-28 shrink-0 text-[#9fe8c7]">{k}</span>
                <span className="text-sm text-[#7a8094] leading-6">{v}</span>
              </div>
            ))}
          </div>
        </Section>

        <div className="pl-4 flex items-center gap-5 pt-2">
          <Link
            href="/play"
            className="px-5 py-2.5 rounded-sm bg-[#3ddc97] text-[#0b0d12] font-mono text-sm font-medium hover:bg-[#5de8ac]"
          >
            開始遊戲
          </Link>
          <Link href="/how-to-play" className="text-sm text-[#9aa0b0] hover:text-[#d8dbe6] underline underline-offset-4 decoration-[#2a2e38]">
            看各應用程式的用法
          </Link>
        </div>
      </main>
    </div>
  );
}
