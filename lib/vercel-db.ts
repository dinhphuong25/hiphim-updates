import { neon } from "@neondatabase/serverless";

export function getDatabaseUrl(): string {
  const primary = (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL
  )?.trim();
  if (primary) return primary;

  for (const [, val] of Object.entries(process.env)) {
    if (typeof val === "string" && val.trim().startsWith("postgresql://")) {
      return val.trim();
    }
  }

  return "";
}

let _cachedSql: any = null;
let _cachedUrl = "";

export function getVercelSql() {
  const url = getDatabaseUrl();
  if (!url) return null;
  if (!_cachedSql || _cachedUrl !== url) {
    _cachedUrl = url;
    _cachedSql = neon(url);
  }
  return _cachedSql;
}

/**
 * Dynamic Proxy for vercelSql so every SQL query evaluates neon(getDatabaseUrl())
 * without failing when DATABASE_URL is absent in local dev or Cloudflare D1 mode.
 */
export const vercelSql: any = new Proxy(
  function () {},
  {
    apply(_target, thisArg, argArray) {
      const sql = getVercelSql();
      if (!sql) {
        return Promise.resolve([]);
      }
      return Reflect.apply(sql, thisArg, argArray);
    },
    get(_target, prop) {
      const sql = getVercelSql();
      if (!sql) {
        return undefined;
      }
      return Reflect.get(sql, prop);
    },
  }
);

let _dbAvailable: boolean | null = null;
let _lastCheckTime = 0;

/**
 * Fast availability check without an extra `SELECT 1` network roundtrip on Vercel HTTP serverless driver.
 * Every caller already wraps individual queries in try/catch with graceful fallback.
 */
export async function ensureVercelDatabase(): Promise<boolean> {
  const url = getDatabaseUrl();
  if (!url) return false;
  const sql = getVercelSql();
  if (!sql) return false;

  // On Vercel with Neon HTTP driver, skip redundant `SELECT 1` ping roundtrip
  if (process.env.VERCEL) {
    return true;
  }

  const now = Date.now();
  if (_dbAvailable !== null && now - _lastCheckTime < 300_000) {
    return _dbAvailable;
  }

  try {
    await sql`SELECT 1`;
    _dbAvailable = true;
    _lastCheckTime = now;
    return true;
  } catch (err: any) {
    _dbAvailable = false;
    _lastCheckTime = now;
    console.warn(
      "[Database] PostgreSQL connection failed, falling back to local file storage:",
      err?.message || err
    );
    return false;
  }
}
