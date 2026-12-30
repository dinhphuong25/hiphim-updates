import { getD1Database } from "@/lib/d1-db";
import { ensureVercelDatabase, vercelSql } from "@/lib/vercel-db";

/**
 * Extracts the real client IP safely on Vercel, Cloudflare, and reverse proxies.
 * Prevents spoofing `cf-connecting-ip` when hosted directly on Vercel without Cloudflare in front.
 */
export function getClientIp(request: { headers: { get(name: string): string | null } }): string {
  const isVercel = Boolean(process.env.VERCEL);
  if (isVercel) {
    return (
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      "unknown"
    );
  }
  const hasCfRay = Boolean(request.headers.get("cf-ray"));
  return (
    (hasCfRay ? request.headers.get("cf-connecting-ip")?.trim() : null) ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

interface RateLimitRow {
  key: string;
  count: number;
  reset_at: number;
  lock_until: number;
}

const memoryStore = new Map<string, RateLimitRow>();
let rateLimitTableReady = false;
let pgRateLimitTableReady = false;

async function ensurePgRateLimitTable(): Promise<boolean> {
  if (pgRateLimitTableReady) return true;
  if (!(await ensureVercelDatabase()) || !vercelSql) return false;
  try {
    await vercelSql`
      CREATE TABLE IF NOT EXISTS hiphim_rate_limits (
        key TEXT PRIMARY KEY,
        count INT NOT NULL DEFAULT 0,
        reset_at BIGINT NOT NULL DEFAULT 0,
        lock_until BIGINT NOT NULL DEFAULT 0
      )
    `;
    pgRateLimitTableReady = true;
    return true;
  } catch (err) {
    console.warn("[RateLimit] Could not ensure Postgres table:", err);
    return false;
  }
}

async function ensureRateLimitTable(): Promise<boolean> {
  if (rateLimitTableReady) return true;
  const d1 = await getD1Database();
  if (!d1) return false;
  try {
    await d1
      .prepare(
        `CREATE TABLE IF NOT EXISTS hiphim_rate_limits (
          key TEXT PRIMARY KEY,
          count INTEGER NOT NULL DEFAULT 0,
          reset_at INTEGER NOT NULL DEFAULT 0,
          lock_until INTEGER NOT NULL DEFAULT 0
        )`
      )
      .run();
    rateLimitTableReady = true;
    return true;
  } catch (err) {
    console.warn("[RateLimit] Could not ensure D1 table:", err);
    return false;
  }
}

async function readEntry(key: string): Promise<RateLimitRow | null> {
  const d1 = await getD1Database();
  if (d1 && (await ensureRateLimitTable())) {
    try {
      const row = await d1
        .prepare("SELECT key, count, reset_at, lock_until FROM hiphim_rate_limits WHERE key = ?")
        .bind(key)
        .first<RateLimitRow>();
      return row ?? null;
    } catch (err) {
      console.warn("[RateLimit] D1 read fallback:", err);
    }
  }
  if (await ensurePgRateLimitTable()) {
    try {
      const rows = await vercelSql`
        SELECT key, count, reset_at, lock_until FROM hiphim_rate_limits WHERE key = ${key} LIMIT 1
      `;
      const row = rows[0] as RateLimitRow | undefined;
      return row ? { ...row, count: Number(row.count), reset_at: Number(row.reset_at), lock_until: Number(row.lock_until) } : null;
    } catch (err) {
      console.warn("[RateLimit] Postgres read fallback:", err);
    }
  }
  return memoryStore.get(key) ?? null;
}

async function writeEntry(entry: RateLimitRow): Promise<void> {
  memoryStore.set(entry.key, entry);
  const d1 = await getD1Database();
  if (d1 && (await ensureRateLimitTable())) {
    try {
      await d1
        .prepare(
          `INSERT INTO hiphim_rate_limits (key, count, reset_at, lock_until)
           VALUES (?, ?, ?, ?)
           ON CONFLICT (key) DO UPDATE SET
             count = excluded.count,
             reset_at = excluded.reset_at,
             lock_until = excluded.lock_until`
        )
        .bind(entry.key, entry.count, entry.reset_at, entry.lock_until)
        .run();
    } catch (err) {
      console.warn("[RateLimit] D1 write warning:", err);
    }
    return;
  }
  if (await ensurePgRateLimitTable()) {
    try {
      await vercelSql`
        INSERT INTO hiphim_rate_limits (key, count, reset_at, lock_until)
        VALUES (${entry.key}, ${entry.count}, ${entry.reset_at}, ${entry.lock_until})
        ON CONFLICT (key) DO UPDATE SET
          count = EXCLUDED.count,
          reset_at = EXCLUDED.reset_at,
          lock_until = EXCLUDED.lock_until
      `;
    } catch (err) {
      console.warn("[RateLimit] Postgres write warning:", err);
    }
  }
}

async function deleteEntry(key: string): Promise<void> {
  memoryStore.delete(key);
  const d1 = await getD1Database();
  if (d1 && (await ensureRateLimitTable())) {
    try {
      await d1.prepare("DELETE FROM hiphim_rate_limits WHERE key = ?").bind(key).run();
    } catch (err) {
      console.warn("[RateLimit] D1 delete warning:", err);
    }
    return;
  }
  if (await ensurePgRateLimitTable()) {
    try {
      await vercelSql`DELETE FROM hiphim_rate_limits WHERE key = ${key}`;
    } catch (err) {
      console.warn("[RateLimit] Postgres delete warning:", err);
    }
  }
}

export async function checkCooldown(key: string): Promise<{ allowed: boolean; waitSeconds: number }> {
  const now = Date.now();
  const entry = await readEntry(key);
  if (entry && entry.reset_at > now) {
    return {
      allowed: false,
      waitSeconds: Math.max(1, Math.ceil((entry.reset_at - now) / 1000)),
    };
  }
  return { allowed: true, waitSeconds: 0 };
}

export async function setCooldown(key: string, cooldownMs: number): Promise<void> {
  const now = Date.now();
  await writeEntry({
    key,
    count: 1,
    reset_at: now + cooldownMs,
    lock_until: 0,
  });
}

export async function checkAttemptLockout(
  key: string
): Promise<{ locked: boolean; waitMinutes: number; count: number }> {
  const now = Date.now();
  const entry = await readEntry(key);
  if (!entry) {
    return { locked: false, waitMinutes: 0, count: 0 };
  }
  if (entry.lock_until > now) {
    return {
      locked: true,
      waitMinutes: Math.max(1, Math.ceil((entry.lock_until - now) / 60_000)),
      count: entry.count,
    };
  }
  if (entry.lock_until > 0 && entry.lock_until <= now) {
    await deleteEntry(key);
    return { locked: false, waitMinutes: 0, count: 0 };
  }
  return { locked: false, waitMinutes: 0, count: entry.count };
}

export async function recordFailedAttempt(
  key: string,
  maxAttempts: number,
  lockoutMs: number
): Promise<{ count: number; locked: boolean; remaining: number }> {
  const now = Date.now();
  const existing = await readEntry(key);
  const prevCount = existing && (existing.lock_until === 0 || existing.lock_until > now) ? existing.count : 0;
  const count = prevCount + 1;
  const locked = count >= maxAttempts;

  await writeEntry({
    key,
    count,
    reset_at: now + lockoutMs,
    lock_until: locked ? now + lockoutMs : 0,
  });

  return {
    count,
    locked,
    remaining: Math.max(0, maxAttempts - count),
  };
}

export async function clearAttemptLockout(key: string): Promise<void> {
  await deleteEntry(key);
}

/**
 * Atomically reserves one attempt BEFORE the secret is verified, so concurrent
 * requests cannot exceed `maxAttempts` guesses per window.
 */
export async function beginAttempt(
  key: string,
  maxAttempts: number,
  windowMs: number
): Promise<{ allowed: boolean; count: number; remaining: number; waitMinutes: number }> {
  const now = Date.now();
  const resetAt = now + windowMs;
  let row: { count: number; lock_until: number } | null = null;

  const d1 = await getD1Database();
  if (d1 && (await ensureRateLimitTable())) {
    try {
      row = await d1
        .prepare(
          `INSERT INTO hiphim_rate_limits (key, count, reset_at, lock_until)
           VALUES (?1, 1, ?2, 0)
           ON CONFLICT (key) DO UPDATE SET
             count = CASE
               WHEN lock_until > 0 AND lock_until <= ?3 THEN 1
               WHEN lock_until = 0 AND reset_at <= ?3 THEN 1
               WHEN lock_until > ?3 THEN count
               ELSE count + 1 END,
             lock_until = CASE WHEN lock_until > 0 AND lock_until <= ?3 THEN 0 ELSE lock_until END,
             reset_at = CASE WHEN lock_until > ?3 THEN reset_at ELSE ?2 END
           RETURNING count, lock_until`
        )
        .bind(key, resetAt, now)
        .first<{ count: number; lock_until: number }>();
    } catch (err) {
      console.warn("[RateLimit] D1 atomic attempt fallback:", err);
      row = null;
    }
  }

  if (!row && (await ensurePgRateLimitTable())) {
    try {
      const rows = await vercelSql`
        INSERT INTO hiphim_rate_limits (key, count, reset_at, lock_until)
        VALUES (${key}, 1, ${resetAt}, 0)
        ON CONFLICT (key) DO UPDATE SET
          count = CASE
            WHEN hiphim_rate_limits.lock_until > 0 AND hiphim_rate_limits.lock_until <= ${now} THEN 1
            WHEN hiphim_rate_limits.lock_until = 0 AND hiphim_rate_limits.reset_at <= ${now} THEN 1
            WHEN hiphim_rate_limits.lock_until > ${now} THEN hiphim_rate_limits.count
            ELSE hiphim_rate_limits.count + 1 END,
          lock_until = CASE WHEN hiphim_rate_limits.lock_until > 0 AND hiphim_rate_limits.lock_until <= ${now} THEN 0 ELSE hiphim_rate_limits.lock_until END,
          reset_at = CASE WHEN hiphim_rate_limits.lock_until > ${now} THEN hiphim_rate_limits.reset_at ELSE ${resetAt} END
        RETURNING count, lock_until
      `;
      if (rows[0]) {
        row = { count: Number(rows[0].count), lock_until: Number(rows[0].lock_until) };
      }
    } catch (err) {
      console.warn("[RateLimit] Postgres atomic attempt fallback:", err);
      row = null;
    }
  }

  if (!row) {
    const entry = memoryStore.get(key);
    if (!entry || (entry.lock_until > 0 && entry.lock_until <= now) || (entry.lock_until === 0 && entry.reset_at <= now)) {
      row = { count: 1, lock_until: 0 };
      memoryStore.set(key, { key, count: 1, reset_at: resetAt, lock_until: 0 });
    } else if (entry.lock_until > now) {
      row = { count: entry.count, lock_until: entry.lock_until };
    } else {
      entry.count += 1;
      entry.reset_at = resetAt;
      row = { count: entry.count, lock_until: 0 };
    }
  }

  const count = Number(row.count);
  const lockUntil = Number(row.lock_until);
  if (lockUntil > now || count > maxAttempts) {
    if (lockUntil <= now) await lockAttempts(key, count, windowMs);
    const until = lockUntil > now ? lockUntil : now + windowMs;
    return { allowed: false, count, remaining: 0, waitMinutes: Math.max(1, Math.ceil((until - now) / 60_000)) };
  }
  return { allowed: true, count, remaining: Math.max(0, maxAttempts - count), waitMinutes: 0 };
}

/** Locks the key for `lockoutMs` (used after the final failed attempt). */
export async function lockAttempts(key: string, count: number, lockoutMs: number): Promise<void> {
  const now = Date.now();
  await writeEntry({ key, count, reset_at: now + lockoutMs, lock_until: now + lockoutMs });
}
