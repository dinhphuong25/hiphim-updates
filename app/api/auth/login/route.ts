import { NextRequest, NextResponse } from "next/server";
import { findUserByEmailPersistent, verifyPassword, isSuperAdmin } from "@/lib/user-store";
import { createUserSessionToken, USER_COOKIE_NAME } from "@/lib/user-token";
import { createSessionToken, ADMIN_COOKIE_NAME, SUPER_ADMIN_EMAIL } from "@/lib/admin-auth";
import {
  getClientIp,
  checkAttemptLockout,
  recordFailedAttempt,
  clearAttemptLockout,
} from "@/lib/auth-rate-limit";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập đầy đủ Email và Mật khẩu" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const attemptKey = `login:${ip}:${normalizedEmail}`;

    const lockout = await checkAttemptLockout(attemptKey);
    if (lockout.locked) {
      return NextResponse.json(
        {
          success: false,
          error: `Tài khoản tạm khóa đăng nhập do nhập sai mật khẩu quá ${MAX_FAILED_ATTEMPTS} lần. Vui lòng thử lại sau ${lockout.waitMinutes} phút.`,
        },
        { status: 429 }
      );
    }

    const user = await findUserByEmailPersistent(normalizedEmail);
    if (!user) {
      await recordFailedAttempt(attemptKey, MAX_FAILED_ATTEMPTS, LOCKOUT_DURATION_MS);
      return NextResponse.json(
        { success: false, error: "Tài khoản hoặc mật khẩu không chính xác" },
        { status: 401 }
      );
    }

    const isValid =
      (await verifyPassword(password, user.passwordHash)) ||
      (password !== password.trim() && (await verifyPassword(password.trim(), user.passwordHash)));
    if (!isValid) {
      await recordFailedAttempt(attemptKey, MAX_FAILED_ATTEMPTS, LOCKOUT_DURATION_MS);
      return NextResponse.json(
        { success: false, error: "Tài khoản hoặc mật khẩu không chính xác" },
        { status: 401 }
      );
    }

    await clearAttemptLockout(attemptKey);

    if (user.isLocked || user.bannedUntil === -1) {
      return NextResponse.json(
        {
          success: false,
          error: `Tài khoản của bạn đã bị KHÓA VĨNH VIỄN do: "${user.banReason || "Vi phạm quy chế sử dụng website"}". Vui lòng liên hệ Quản trị viên để được hỗ trợ.`,
        },
        { status: 403 }
      );
    }

    const now = Date.now();
    if (user.bannedUntil && user.bannedUntil > now) {
      const remainingMinutes = Math.max(1, Math.ceil((user.bannedUntil - now) / 60_000));
      const remainingLabel =
        remainingMinutes >= 60
          ? `${Math.ceil(remainingMinutes / 60)} giờ`
          : `${remainingMinutes} phút`;
      return NextResponse.json(
        {
          success: false,
          error: `Tài khoản của bạn đang bị tạm khóa (${remainingLabel} còn lại) do: "${user.banReason || "Vi phạm quy định hệ thống"}".`,
        },
        { status: 403 }
      );
    }

    const isSuper = isSuperAdmin(user);
    const role = isSuper ? "superadmin" : user.role || "user";
    const sessionToken = await createUserSessionToken(user.id, user.email, {
      name: user.name,
      avatar: user.avatar,
      role,
      isVerified: user.isVerified,
      sessionVersion: user.sessionVersion || 1,
    });

    const response = NextResponse.json({
      success: true,
      message: "Đăng nhập thành công!",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        isVerified: user.isVerified,
        role,
        createdAt: user.createdAt,
        isLocked: false,
        bannedUntil: 0,
        banReason: "",
        bannedAt: undefined,
        favorites: user.favorites || [],
        history: user.history || [],
      },
    });

    response.cookies.set({
      name: USER_COOKIE_NAME,
      value: sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 86400 * 30,
      path: "/",
    });

    if (isSuper || role === "admin") {
      const adminToken = await createSessionToken(user.email || SUPER_ADMIN_EMAIL);
      response.cookies.set({
        name: ADMIN_COOKIE_NAME,
        value: adminToken,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 86400 * 7,
        path: "/",
      });
    }

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { success: false, error: "Đã xảy ra lỗi khi đăng nhập" },
      { status: 500 }
    );
  }
}
