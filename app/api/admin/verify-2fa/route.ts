import { NextRequest, NextResponse } from "next/server";
import { getBaseAdminSession } from "@/lib/admin-auth";
import {
  ADMIN_2FA_COOKIE_NAME,
  ADMIN_2FA_TTL_SECONDS,
  createAdmin2faCookieValue,
  isAdminTotpConfigured,
  verifyAdmin2faCookieValue,
  verifyAdminTotp,
} from "@/lib/admin-totp";
import { beginAttempt, clearAttemptLockout, lockAttempts } from "@/lib/auth-rate-limit";

const MAX_2FA_ATTEMPTS = 5;
const LOCKOUT_2FA_MS = 15 * 60 * 1000;

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getBaseAdminSession(req);
  if (!session) {
    return NextResponse.json({ authorized: false, totpConfigured: false, verified: false }, { status: 401 });
  }

  const totpConfigured = isAdminTotpConfigured();
  if (!totpConfigured) {
    return NextResponse.json({ authorized: true, totpConfigured: false, verified: false });
  }

  const token = req.cookies.get(ADMIN_2FA_COOKIE_NAME)?.value;
  const verified = await verifyAdmin2faCookieValue(token, session.subject);
  return NextResponse.json({ authorized: true, totpConfigured: true, verified });
}

export async function POST(req: NextRequest) {
  const session = await getBaseAdminSession(req);
  if (!session) {
    return NextResponse.json({ success: false, error: "Phiên đăng nhập quản trị không hợp lệ" }, { status: 401 });
  }

  if (!isAdminTotpConfigured()) {
    return NextResponse.json(
      { success: false, error: "Chưa cấu hình ADMIN_TOTP_SECRET trên máy chủ" },
      { status: 503 }
    );
  }

  let body: { code?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }

  const lockKey = `admin_2fa:${session.subject.toLowerCase()}`;
  const attempt = await beginAttempt(lockKey, MAX_2FA_ATTEMPTS, LOCKOUT_2FA_MS);
  if (!attempt.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Bạn đã nhập sai mã OTP quá ${MAX_2FA_ATTEMPTS} lần. Vui lòng thử lại sau ${attempt.waitMinutes} phút.`,
      },
      { status: 429 }
    );
  }

  const ok = await verifyAdminTotp(String(body.code || ""));
  if (!ok) {
    if (attempt.remaining <= 0) {
      await lockAttempts(lockKey, attempt.count, LOCKOUT_2FA_MS);
    }
    return NextResponse.json(
      {
        success: false,
        error:
          attempt.remaining > 0
            ? `Mã OTP không đúng (Còn ${attempt.remaining} lần thử)`
            : `Bạn đã nhập sai quá ${MAX_2FA_ATTEMPTS} lần. Tạm khóa 15 phút.`,
      },
      { status: 400 }
    );
  }

  await clearAttemptLockout(lockKey);

  const cookieValue = await createAdmin2faCookieValue(session.subject);
  const res = NextResponse.json({ success: true, message: "Xác thực bảo mật 2 lớp thành công" });
  res.cookies.set({
    name: ADMIN_2FA_COOKIE_NAME,
    value: cookieValue,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: ADMIN_2FA_TTL_SECONDS,
    path: "/",
  });
  return res;
}
