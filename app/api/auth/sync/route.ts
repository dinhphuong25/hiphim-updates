import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { syncUserDataPersistent } from "@/lib/user-store";
import { verifyUserSessionToken, USER_COOKIE_NAME } from "@/lib/user-token";

const MAX_SYNC_PAYLOAD_BYTES = 256 * 1024; // 256 KB strict limit

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_SYNC_PAYLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu đồng bộ vượt quá dung lượng cho phép" },
        { status: 413 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(USER_COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ success: false, error: "Chưa đăng nhập" }, { status: 401 });
    }

    const payload = await verifyUserSessionToken(token);
    if (!payload) {
      return NextResponse.json({ success: false, error: "Phiên đăng nhập không hợp lệ" }, { status: 401 });
    }

    const rawText = await request.text();
    if (rawText.length > MAX_SYNC_PAYLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu đồng bộ vượt quá dung lượng cho phép" },
        { status: 413 }
      );
    }

    const body = rawText ? JSON.parse(rawText) : {};
    const favorites = Array.isArray(body?.favorites) ? body.favorites.slice(0, 200) : undefined;
    const history = Array.isArray(body?.history) ? body.history.slice(0, 50) : undefined;
    const mode: "merge" | "replace" = body?.mode === "replace" ? "replace" : "merge";

    const synced = await syncUserDataPersistent(payload.userId, favorites, history, mode);

    return NextResponse.json({
      success: true,
      favorites: synced.favorites,
      history: synced.history,
    });
  } catch (err) {
    console.error("Sync error:", err);
    return NextResponse.json(
      { success: false, error: "Đã xảy ra lỗi khi đồng bộ dữ liệu" },
      { status: 500 }
    );
  }
}
