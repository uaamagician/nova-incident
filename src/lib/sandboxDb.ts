import initSqlJs, { type Database } from "sql.js";

let dbPromise: Promise<Database> | null = null;

async function loadDb(): Promise<Database> {
  const SQL = await initSqlJs({
    locateFile: (file) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${file}`,
  });
  const db = new SQL.Database();
  db.run(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      username TEXT,
      password TEXT,
      role TEXT
    );
    INSERT INTO users (username, password, role) VALUES
      ('admin', 'n0va-r00t-2024', 'admin'),
      ('guest', 'guest123', 'guest');

    CREATE TABLE products (
      id INTEGER PRIMARY KEY,
      name TEXT,
      price INTEGER
    );
    INSERT INTO products (name, price) VALUES
      ('二手腳踏車', 1200),
      ('木製書桌', 2500),
      ('兒童玩具組', 450),
      ('露營爐具', 1800);

    CREATE TABLE books (
      id INTEGER PRIMARY KEY,
      title TEXT,
      author TEXT
    );
    INSERT INTO books (title, author) VALUES
      ('網路與資訊安全入門', '林雅婷'),
      ('資料庫系統概論', '陳志宏'),
      ('SQL 從零開始', '吳冠霖'),
      ('網頁程式設計實戰', '王小明'),
      ('安全軟體開發守則', '周品妤'),
      ('密碼學的故事', '張以安'),
      ('作業系統圖解', '李大維'),
      ('數位時代的倫理學', '黃書瑋'),
      ('Python 資料處理', '鄭雅文'),
      ('校園貓咪觀察日記', '攝影社');

    CREATE TABLE admin_notes (
      id INTEGER PRIMARY KEY,
      note TEXT
    );
    INSERT INTO admin_notes (note) VALUES
      ('這個賣場帳號是用借來的身分證申請的,款項都走加密貨幣轉帳,查不到本名。記得別留真實聯絡方式。—M');
  `);
  return db;
}

// Lazily shared across the whole tab: the practice target should feel like
// one persistent (if disposable) system, not a fresh DB per command.
function getSandboxDb(): Promise<Database> {
  if (!dbPromise) dbPromise = loadDb();
  return dbPromise;
}

interface QueryResult {
  rows: Record<string, unknown>[];
  error: string | null;
}

async function runRawQuery(query: string): Promise<QueryResult> {
  const db = await getSandboxDb();
  try {
    const res = db.exec(query);
    const rows: Record<string, unknown>[] = [];
    if (res[0]) {
      for (const row of res[0].values) {
        const obj: Record<string, unknown> = {};
        res[0].columns.forEach((c, i) => (obj[c] = row[i]));
        rows.push(obj);
      }
    }
    return { rows, error: null };
  } catch (err) {
    return { rows: [], error: err instanceof Error ? err.message : String(err) };
  }
}

export interface LoginAttemptResult {
  query: string;
  rows: Record<string, unknown>[];
  error: string | null;
  bypassed: boolean;
}

// Builds the query by raw string concatenation on purpose — this mirrors the
// fictional practice target's own (broken) login page, which is exactly what
// makes it respond to injected SQL instead of just comparing credentials.
export async function attemptLogin(username: string, password: string): Promise<LoginAttemptResult> {
  const escaped = (s: string) => s.replace(/\0/g, "");
  const query = `SELECT username, role FROM users WHERE username = '${escaped(username)}' AND password = '${escaped(password)}';`;
  const { rows, error } = await runRawQuery(query);

  // A real credential match never needs a quote character; if one got
  // typed and a row still came back, the query's structure was changed.
  const bypassed = rows.length > 0 && /['"]/.test(username + password);
  return { query, rows, error, bypassed };
}

export interface SearchResult {
  query: string;
  rows: Record<string, unknown>[];
  error: string | null;
  leaked: boolean;
}

// Same idea, different shape of bug: the keyword is concatenated straight
// into a LIKE clause, which is just as breakable with a UNION SELECT that
// pulls columns out of a table the search was never meant to touch.
export async function searchProducts(keyword: string): Promise<SearchResult> {
  const escaped = (s: string) => s.replace(/\0/g, "");
  const query = `SELECT name, price FROM products WHERE name LIKE '%${escaped(keyword)}%';`;
  const { rows, error } = await runRawQuery(query);

  const db = await getSandboxDb();
  const notesRes = db.exec("SELECT note FROM admin_notes;");
  const notes = new Set((notesRes[0]?.values ?? []).map((r) => r[0]));
  const leaked = rows.some((r) => notes.has(r.name as string));

  return { query, rows, error, leaked };
}

export interface BookResult {
  query: string;
  rows: { title: string; author: string }[];
}

// The library catalogue is the "well written" counterpart to the practice
// targets: the keyword is bound as a parameter, so it can only ever be data.
export async function searchBooks(keyword: string): Promise<BookResult> {
  const db = await getSandboxDb();
  const stmt = db.prepare("SELECT title, author FROM books WHERE title LIKE ?");
  stmt.bind([`%${keyword}%`]);
  const rows: { title: string; author: string }[] = [];
  while (stmt.step()) {
    const r = stmt.getAsObject();
    rows.push({ title: String(r.title), author: String(r.author) });
  }
  stmt.free();
  return { query: "SELECT title, author FROM books WHERE title LIKE ?", rows };
}
