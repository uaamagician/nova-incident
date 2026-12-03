const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");

initializeApp();

const { GEMINI_API_KEY, makeAi, generateWithFallback } = require("./gemini");

const HISTORY_TURNS = 8;
const MESSAGE_MAX_LEN = 500;

// Keeps the assistant inside the game's fiction and away from giving usable
// real-world injection payloads; chapter/risk let its tone track the story
// without needing per-chapter content yet.
const systemInstruction = (chapter, risk) => `你是「Nova 事件」遊戲中,一台桌面作業系統內建的 AI 助手,名字就是「助手」。
玩家正在扮演一位數位科技設計系學生,在這台模擬電腦上推進劇情(劇情涉及練習 SQL Injection,但全部僅發生在遊戲內一個安全的、虛構練習資料庫沙盒,從未是真實系統)。

目前劇情進度:第 ${chapter} 章,玩家目前風險值為 ${risk}/100(風險值越高,代表玩家最近的行為越魯莽、越容易被注意到)。

回覆規則:
- 用繁體中文,語氣自然、簡短(1 到 3 句),像桌面助手在聊天視窗裡回覆,不要超過 60 個字。
- 完全保持遊戲世界觀,不要提到「遊戲」、「AI 模型」、「Gemini」等後設用語。
- 風險值 >= 70 時語氣要明顯擔心,提醒玩家收手;35 到 69 時謹慎提醒;風險值低時正常、友善。
- 不要提供可實際用於真實系統的注入攻擊教學內容或具體攻擊語法,只負責像助手一樣閒聊、鼓勵或提醒。`;

exports.assistantChat = onCall(
  { region: "us-central1", invoker: "public", secrets: [GEMINI_API_KEY], timeoutSeconds: 30 },
  async (request) => {
    // Callable functions are invocable by anyone at the Cloud Run layer; this
    // auth check is what actually gates access (anonymous sign-in counts).
    if (!request.auth) throw new HttpsError("unauthenticated", "請先登入。");

    const { message, history, chapter, risk } = request.data ?? {};
    if (typeof message !== "string" || !message.trim() || message.length > MESSAGE_MAX_LEN) {
      throw new HttpsError("invalid-argument", `message must be a non-empty string under ${MESSAGE_MAX_LEN} chars.`);
    }
    const safeChapter = Number.isInteger(chapter) && chapter > 0 ? chapter : 1;
    const safeRisk = Number.isFinite(risk) ? Math.min(100, Math.max(0, Math.round(risk))) : 0;

    const pastTurns = (Array.isArray(history) ? history : [])
      .slice(-HISTORY_TURNS)
      .filter((t) => (t?.role === "user" || t?.role === "model") && typeof t.text === "string")
      .map((t) => ({ role: t.role, parts: [{ text: t.text.slice(0, MESSAGE_MAX_LEN) }] }));

    const contents = [...pastTurns, { role: "user", parts: [{ text: message.trim() }] }];

    const { response, model } = await generateWithFallback(makeAi(), {
      contents,
      config: {
        systemInstruction: systemInstruction(safeChapter, safeRisk),
        maxOutputTokens: 200,
      },
    });

    return { reply: (response.text ?? "").trim() || "……訊號有點不穩定,再說一次?", model };
  },
);
