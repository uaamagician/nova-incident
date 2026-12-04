import type { AppId } from "./types";

export type Category = "工具" | "安全" | "娛樂";

export interface CatalogItem {
  id: AppId | `soon-${string}`;
  name: string;
  tagline: string;
  desc: string;
  category: Category;
  price: number;
  size: string;
  rating: number;
  tile: string;
  soon?: boolean;
}

export const CATALOG: CatalogItem[] = [
  {
    id: "viewer",
    name: "喵看圖",
    tagline: "可愛又好用的圖片檢視器",
    desc: "支援 PNG、JPG,可以逐張瀏覽、放大縮小,還能查看照片的詳細資料(拍攝時間、裝置、備註)。有時候,線索就藏在照片的資訊裡。",
    category: "工具",
    price: 0,
    size: "3.2 MB",
    rating: 4.8,
    tile: "from-[#b8e8ff] to-[#52b4ee]",
  },
  {
    id: "archive",
    name: "拉鍊精靈",
    tagline: "壓縮檔解壓縮小幫手",
    desc: "開啟 ZIP 壓縮檔、查看內容、輸入密碼解壓縮。收到來路不明的壓縮檔時,先看清楚裡面有什麼再解開。",
    category: "工具",
    price: 0,
    size: "1.8 MB",
    rating: 4.6,
    tile: "from-[#ffe6a0] to-[#e8a526]",
  },
  {
    id: "antivirus",
    name: "小盾防護",
    tagline: "即時防護 + 全機掃描",
    desc: "即時攔截惡意附件與木馬,也可以手動掃描整台電腦,把可疑檔案隔離起來。你做的事越踩線,越需要它。",
    category: "安全",
    price: 300,
    size: "24 MB",
    rating: 4.4,
    tile: "from-[#b9f0c8] to-[#2fb468]",
  },
  {
    id: "music",
    name: "Lofi 小站",
    tagline: "讀書、寫報告、發呆都適合",
    desc: "一整天的 Lofi 電台。聽完一首歌,心情大概會放鬆一點點。朋友推薦的歌單也會出現在這裡。",
    category: "娛樂",
    price: 0,
    size: "12 MB",
    rating: 4.9,
    tile: "from-[#ffc2e6] to-[#e260b4]",
  },
  {
    id: "soon-monitor",
    name: "系統監視器",
    tagline: "看看電腦在偷偷做什麼",
    desc: "即將推出。",
    category: "工具",
    price: 0,
    size: "—",
    rating: 0,
    tile: "from-[#d8dff0] to-[#8b98bd]",
    soon: true,
  },
  {
    id: "soon-pomodoro",
    name: "番茄鐘",
    tagline: "專心二十五分鐘",
    desc: "即將推出。",
    category: "工具",
    price: 0,
    size: "—",
    rating: 0,
    tile: "from-[#ffc4b8] to-[#ee6b55]",
    soon: true,
  },
];
