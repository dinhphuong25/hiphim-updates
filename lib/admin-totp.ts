import { timingSafeEqualStr } from "@/lib/admin-token";

export const ADMIN_2FA_COOKIE_NAME = "hiphim_admin_2fa";
export const ADMIN_2FA_TTL_SECONDS = 7200; // 2 hours

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function getTotpSecret(): string {
  return (process.env.ADMIN_TOTP_SECRET || "").trim().toUpperCase().replace(/[\s=-]+/g, "");
}

function getSigningSecret(): string {
  const s = process.env.ADMIN_JWT_SECRET?.trim() || process.env.USER_JWT_SECRET?.trim();
  if (s) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_JWT_SECRET environment variable is required in production");
  }
  return "dev_only_local_admin_2fa_secret";
}

export function isAdminTotpConfigured(): boolean {
  return getTotpSecret().length >= 16;
}

function decodeBase32(input: string): Uint8Array {
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of input) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

async function generateTotpAtStep(secretBytes: Uint8Array, step: number): Promise<string> {
  const counter = new Uint8Array(8);
  let t = step;
  for (let i = 7; i >= 0; i--) {
    counter[i] = t & 0xff;
    t = Math.floor(t / 256);
  }

  const keyBytes = new Uint8Array(secretBytes.length);
  keyBytes.set(secretBytes);
  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes.buffer,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const hmac = new Uint8Array(await crypto.subtle.sign("HMAC", key, counter.buffer));
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, "0");
}

/** Verifies a 6-digit RFC 6238 TOTP code (±1 step window for clock skew). */
export async function verifyAdminTotp(code: string): Promise<boolean> {
  const clean = (code || "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(clean)) return false;

  const secret = getTotpSecret();
  if (!secret) return false;

  const secretBytes = decodeBase32(secret);
  if (secretBytes.length < 10) return false;

  const currentStep = Math.floor(Date.now() / 1000 / 30);
  let matched = false;
  for (const delta of [-1, 0, 1]) {
    const expected = await generateTotpAtStep(secretBytes, currentStep + delta);
    if (timingSafeEqualStr(clean, expected)) {
      matched = true;
    }
  }
  return matched;
}

async function sign2fa(data: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
  return Array.from(sig).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createAdmin2faCookieValue(subject: string): Promise<string> {
  const expiresAt = Date.now() + ADMIN_2FA_TTL_SECONDS * 1000;
  const payload = `${subject}:${expiresAt}`;
  const sig = await sign2fa(payload);
  return `${payload}:${sig}`;
}

export async function verifyAdmin2faCookieValue(
  token: string | null | undefined,
  expectedSubject?: string
): Promise<boolean> {
  if (!token || token.length > 512) return false;
  const parts = token.split(":");
  if (parts.length !== 3) return false;
  const [subject, expiresAtStr, sig] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!subject || Number.isNaN(expiresAt) || Date.now() > expiresAt) return false;
  if (expectedSubject && subject.toLowerCase() !== expectedSubject.toLowerCase()) return false;

  try {
    const expectedSig = await sign2fa(`${subject}:${expiresAtStr}`);
    return timingSafeEqualStr(sig, expectedSig);
  } catch {
    return false;
  }
}
