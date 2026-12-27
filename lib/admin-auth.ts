import {
  SUPER_ADMIN_EMAIL,
  findUserByEmailPersistent,
  findUserByIdPersistent,
  isSuperAdmin,
  verifyPassword,
  hashPassword,
  updateUserPersistent,
} from "./user-store";
import type { NextRequest } from "next/server";
import { verifyUserSessionToken, USER_COOKIE_NAME } from "./user-token";
import { createSessionToken, verifySessionToken, ADMIN_COOKIE_NAME } from "./admin-token";
import {
  ADMIN_2FA_COOKIE_NAME,
  isAdminTotpConfigured,
  verifyAdmin2faCookieValue,
} from "./admin-totp";
export { createSessionToken, verifySessionToken, ADMIN_COOKIE_NAME } from "./admin-token";

export { SUPER_ADMIN_EMAIL };

export type AdminLevel = "superadmin" | "admin";

/**
 * Verifies the underlying user/admin login session (without requiring 2FA OTP yet).
 */
export async function getBaseAdminSession(
  req: NextRequest
): Promise<{ level: AdminLevel; subject: string } | null> {
  const userToken = req.cookies.get(USER_COOKIE_NAME)?.value;
  if (userToken) {
    const payload = await verifyUserSessionToken(userToken);
    if (payload?.userId) {
      const user = await findUserByIdPersistent(payload.userId).catch(() => null);
      if (user && !user.isLocked) {
        if (isSuperAdmin(user)) return { level: "superadmin", subject: user.email || user.id };
        if (user.role === "admin") return { level: "admin", subject: user.email || user.id };
      }
    }
  }

  // Admin dashboard session (token payload = "<email>:<expiresAt>:<sig>")
  const adminToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (adminToken && (await verifySessionToken(adminToken))) {
    const username = adminToken.split(":")[0] || "";
    if (isSuperAdmin(username) || username.toLowerCase() === SUPER_ADMIN_EMAIL.split("@")[0].toLowerCase()) {
      return { level: "superadmin", subject: username };
    }
    const user = username.includes("@") ? await findUserByEmailPersistent(username).catch(() => null) : null;
    if (user && !user.isLocked) {
      if (isSuperAdmin(user)) return { level: "superadmin", subject: user.email || user.id };
      if (user.role === "admin") return { level: "admin", subject: user.email || user.id };
    }
  }

  return null;
}

/**
 * Resolves the admin level of the request. Requires BOTH a live admin session
 * AND a valid 2FA TOTP verification cookie (when TOTP is configured or in production).
 */
export async function getAdminLevel(req: NextRequest): Promise<AdminLevel | null> {
  const session = await getBaseAdminSession(req);
  if (!session) return null;

  if (isAdminTotpConfigured() || process.env.NODE_ENV === "production") {
    const twoFaToken = req.cookies.get(ADMIN_2FA_COOKIE_NAME)?.value;
    const verified = await verifyAdmin2faCookieValue(twoFaToken, session.subject);
    if (!verified) return null;
  }

  return session.level;
}

/**
 * Checks if incoming request has valid admin or superadmin permissions.
 */
export async function isAuthorizedAdminRequest(req: NextRequest): Promise<boolean> {
  return (await getAdminLevel(req)) !== null;
}

/**
 * Validates admin credentials.
 * Per security specification: Only configured SUPER_ADMIN_EMAIL has superadmin privileges.
 * The default 'admin' account is disabled.
 */
export async function checkAdminCredentials(usernameOrEmail: string, password: string): Promise<boolean> {
  const input = (usernameOrEmail || "").trim().toLowerCase();
  const superEmail = SUPER_ADMIN_EMAIL.toLowerCase();
  const superPrefix = superEmail.split("@")[0].toLowerCase();

  const isMatch = input === superEmail || input === superPrefix;
  if (!isMatch) {
    return false;
  }

  const adminUser = await findUserByEmailPersistent(SUPER_ADMIN_EMAIL);
  if (!adminUser || !adminUser.passwordHash) {
    return false;
  }

  return await verifyPassword(password.trim(), adminUser.passwordHash);
}

/**
 * Updates Super Admin password directly in the user store.
 */
export async function updateAdminPassword(newPassword: string, _username?: string): Promise<boolean> {
  try {
    const adminUser = await findUserByEmailPersistent(SUPER_ADMIN_EMAIL);
    if (!adminUser) return false;

    const newHash = await hashPassword(newPassword);
    const updated = await updateUserPersistent(adminUser.id, { passwordHash: newHash });
    return !!updated;
  } catch (err) {
    console.error("Could not update super admin password:", err);
    return false;
  }
}
