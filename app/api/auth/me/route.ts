import { NextResponse, after } from "next/server";
import { cookies } from "next/headers";
import {
  findUserByIdPersistent,
  findUserByEmailPersistent,
  touchUserActivityPersistent,
  isSuperAdmin,
} from "@/lib/user-store";
import { verifyUserSessionToken, USER_COOKIE_NAME } from "@/lib/user-token";
import { createSessionToken, ADMIN_COOKIE_NAME, SUPER_ADMIN_EMAIL } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, private",
  "Pragma": "no-cache",
  "Expires": "0",
};

function buildUnauthenticatedResponse(clearCookies = false) {
  const res = NextResponse.json({ authenticated: false }, { headers: NO_CACHE_HEADERS });
  if (clearCookies) {
    res.cookies.delete(USER_COOKIE_NAME);
    res.cookies.delete(ADMIN_COOKIE_NAME);
  }
  return res;
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(USER_COOKIE_NAME)?.value;

    if (!token) {
      return buildUnauthenticatedResponse(false);
    }

    const payload = await verifyUserSessionToken(token);
    if (!payload) {
      return buildUnauthenticatedResponse(true);
    }

    const storedUser =
      (payload.email ? await findUserByEmailPersistent(payload.email) : null) ||
      (await findUserByIdPersistent(payload.userId));

    if (!storedUser) {
      return buildUnauthenticatedResponse(true);
    }

    const currentVersion = storedUser.sessionVersion || 1;
    if (currentVersion > 1 && (payload.sessionVersion || 1) !== currentVersion) {
      return buildUnauthenticatedResponse(true);
    }

    after(async () => {
      await touchUserActivityPersistent(storedUser.id).catch(() => {});
    });

    const isSuper = isSuperAdmin(storedUser);
    const role = isSuper ? "superadmin" : storedUser.role || "user";

    let isLocked = Boolean(storedUser.isLocked);
    let bannedUntil = storedUser.bannedUntil;
    let banReason = storedUser.banReason;
    if (bannedUntil && bannedUntil > 0 && bannedUntil <= Date.now()) {
      isLocked = false;
      bannedUntil = 0;
      banReason = "";
    }
    const isActivelyBanned = isLocked || Boolean(bannedUntil && (bannedUntil === -1 || bannedUntil > Date.now()));

    const response = NextResponse.json(
      {
        authenticated: true,
        user: {
          id: storedUser.id,
          email: storedUser.email,
          name: storedUser.name,
          avatar: storedUser.avatar,
          isVerified: storedUser.isVerified,
          role,
          createdAt: storedUser.createdAt,
          lastActiveAt: new Date().toISOString(),
          isLocked,
          bannedUntil,
          banReason,
          bannedAt: storedUser.bannedAt,
          favorites: storedUser.favorites || [],
          history: storedUser.history || [],
          favoritesCount: (storedUser.favorites || []).length,
          historyCount: (storedUser.history || []).length,
        },
      },
      { headers: NO_CACHE_HEADERS }
    );

    if ((isSuper || role === "admin") && !isActivelyBanned) {
      const adminToken = await createSessionToken(storedUser.email || SUPER_ADMIN_EMAIL);
      response.cookies.set({
        name: ADMIN_COOKIE_NAME,
        value: adminToken,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 86400 * 7,
        path: "/",
      });
    } else if (cookieStore.has(ADMIN_COOKIE_NAME)) {
      response.cookies.delete(ADMIN_COOKIE_NAME);
    }

    return response;
  } catch (err) {
    console.error("Get me error:", err);
    return buildUnauthenticatedResponse(false);
  }
}
