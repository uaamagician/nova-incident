# NOVA 事件

模擬桌面的互動敘事遊戲(課程作業)。玩家登入後操作一個模擬的電腦桌面——郵件、瀏覽器、備忘錄、終端機、AI 助手、資料夾、垃圾桶、錢包——透過這些應用程式的互動推進劇情。

## 開發

```bash
npm install
npm run dev
```

需要在專案根目錄建立 `.env.local`(參考 `.env.example`),填入 Firebase 專案的 Web SDK 設定。

## 技術棧

- Next.js (App Router) + TypeScript + Tailwind CSS
- Firebase Authentication(匿名登入)+ Firestore(存檔)
- Zustand(前端狀態管理)+ Framer Motion(動畫)

## 專案結構

- `src/app/` 外層網站(首頁、故事、玩法說明、關於)與 `/play` 遊戲入口
- `src/components/` 桌面、視窗系統、工作列、各應用程式元件
- `src/lib/` Firebase 設定、遊戲狀態型別、zustand store、存讀檔邏輯

## 待辦

- [x] Firebase 後台啟用「匿名登入」(Authentication → Sign-in method → Anonymous)
- [ ] 美術資產(圖示、插圖)
- [ ] 各章節劇情內容與終端機謎題設計
