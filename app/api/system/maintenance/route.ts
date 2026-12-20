import { NextRequest, NextResponse } from "next/server";
import {
  getMaintenanceStateAsync,
  setMaintenanceStateAsync,
  verifyMaintenanceToken,
  computeBypassCookieValue,
  MAINTENANCE_COOKIE_NAME,
  BYPASS_COOKIE_NAME,
} from "@/lib/maintenance";
import { isAuthorizedAdminRequest } from "@/lib/admin-auth";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "CDN-Cache-Control": "no-store",
  "Cloudflare-CDN-Cache-Control": "no-store",
};

const DEFAULT_REASON = "Hệ thống đang được nâng cấp định kỳ để cải thiện tốc độ và dịch vụ.";

type Action = "enable" | "disable" | "bypass";

async function performAction(action: string | null, durationMinutes: number, reason?: string | null) {
  if (action === "bypass") {
    const res = NextResponse.json({ success: true, message: "Admin bypass verified successfully" }, { headers: NO_STORE_HEADERS });
    const envSecret = process.env.SYSTEM_MAINTENANCE_TOKEN;
    if (envSecret) {
      res.cookies.set(BYPASS_COOKIE_NAME, await computeBypassCookieValue(envSecret), {
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 86400 * 7,
      });
    }
    return res;
  }

  if (action === "enable") {
    const minutes = Number.isFinite(durationMinutes) && durationMinutes > 0 ? durationMinutes : 60;
    const state = await setMaintenanceStateAsync({
      enabled: true,
      reason: reason || DEFAULT_REASON,
      startedAt: new Date().toISOString(),
      estimatedEndTime: new Date(Date.now() + minutes * 60 * 1000).toISOString(),
    });
    const res = NextResponse.json(
      { success: true, message: "Maintenance mode enabled successfully", state },
      { headers: NO_STORE_HEADERS }
    );
    res.cookies.set(MAINTENANCE_COOKIE_NAME, "true", {
      path: "/",
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 86400 * 3,
    });
    return res;
  }

  if (action === "disable") {
    const state = await setMaintenanceStateAsync({ enabled: false });
    const res = NextResponse.json(
      { success: true, message: "Maintenance mode disabled successfully", state },
      { headers: NO_STORE_HEADERS }
    );
    res.cookies.set(MAINTENANCE_COOKIE_NAME, "false", {
      path: "/",
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
    });
    return res;
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

function isValidAction(action: unknown): action is Action {
  return action === "enable" || action === "disable" || action === "bypass";
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const action = searchParams.get("action");

  // 1. Public read-only status check
  if (!action) {
    const state = await getMaintenanceStateAsync();
    return NextResponse.json(state, { headers: NO_STORE_HEADERS });
  }

  // State-changing GET requests are only accepted with the operator secret (never with
  // cookies alone) so a cross-site link cannot toggle maintenance for a logged-in admin.
  const secret = searchParams.get("secret") || searchParams.get("token");
  if (!isValidAction(action) || !verifyMaintenanceToken(secret)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Use POST with an admin session." },
      { status: 401 }
    );
  }

  return performAction(action, parseInt(searchParams.get("duration") || "60", 10), searchParams.get("reason"));
}

export async function POST(req: NextRequest) {
  let body: { action?: string; secret?: string; duration?: number; reason?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  const isAdmin = await isAuthorizedAdminRequest(req);
  if (!isAdmin && !verifyMaintenanceToken(body.secret)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    return await performAction(body.action ?? null, Number(body.duration ?? 60), body.reason);
  } catch (err) {
    console.error("[Maintenance] Action failed:", err);
    return NextResponse.json({ success: false, error: "Không thể cập nhật trạng thái bảo trì" }, { status: 500 });
  }
}
