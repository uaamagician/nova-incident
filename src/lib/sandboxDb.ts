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
  `);
  return db;
}

// Lazily shared across the whole tab: the practice target should feel like
// one persistent (if disposable) system, not a fresh DB per command.
function getSandboxDb(): Promise<Database> {
  if (!dbPromise) dbPromise = loadDb();
  return dbPromise;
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
  const db = await getSandboxDb();
  const escaped = (s: string) => s.replace(/\0/g, "");
  const query = `SELECT username, role FROM users WHERE username = '${escaped(username)}' AND password = '${escaped(password)}';`;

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
    // A real credential match never needs a quote character; if one got
    // typed and a row still came back, the query's structure was changed.
    const bypassed = rows.length > 0 && /['"]/.test(username + password);
    return { query, rows, error: null, bypassed };
  } catch (err) {
    return { query, rows: [], error: err instanceof Error ? err.message : String(err), bypassed: false };
  }
}
