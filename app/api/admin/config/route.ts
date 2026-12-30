import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_SITE_CONFIG, getSiteConfigAsync, saveSiteConfigAsync, type SiteConfig } from "@/lib/site-config";
import { isAuthorizedAdminRequest } from "@/lib/admin-auth";
import { syncMaintenanceFlag } from "@/lib/maintenance";
import { clearMemoryEdgeCache } from "@/lib/kv-cache";
import { revalidatePath, revalidateTag } from "next/cache";

const ALLOWED_CONFIG_KEYS = new Set(Object.keys(DEFAULT_SITE_CONFIG));

function pickAllowedConfig(body: unknown): Partial<SiteConfig> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  const picked: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
    if (ALLOWED_CONFIG_KEYS.has(key)) picked[key] = value;
  }
  return picked as Partial<SiteConfig>;
}

export async function GET(req: NextRequest) {
  const isAuthorized = await isAuthorizedAdminRequest(req);

  if (!isAuthorized) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const config = await getSiteConfigAsync(true);
  return NextResponse.json({
    success: true,
    config,
  });
}

export async function POST(req: NextRequest) {
  const isAuthorized = await isAuthorizedAdminRequest(req);

  if (!isAuthorized) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = pickAllowedConfig(await req.json());
    const updatedConfig = await saveSiteConfigAsync(body);

    // Mirror maintenance flag to KV so every isolate and cached page honours it
    if (body.maintenance) {
      await syncMaintenanceFlag(Boolean(updatedConfig.maintenance?.enabled));
    }

    // Revalidate Next.js pages & caches so changes take effect immediately
    clearMemoryEdgeCache();
    try {
      revalidatePath("/", "layout");
      revalidatePath("/");
      revalidatePath("/explore");
      revalidatePath("/bang-xep-hang");
      revalidatePath("/new-updates");
      revalidatePath("/recently");
      revalidatePath("/favorites");
      revalidateTag("featured-movies", "max");
      revalidateTag("featured-movie", "max");
      revalidateTag("categories", "max");
      revalidateTag("countries", "max");
      revalidateTag("rankings", "max");
    } catch (e) {
      console.warn("Revalidate path warning:", e);
    }

    const response = NextResponse.json({
      success: true,
      message: "Cập nhật cấu hình website thành công!",
      config: updatedConfig,
    });

    if (updatedConfig.maintenance?.enabled) {
      response.cookies.set("hiphim_maintenance_active", "true", {
        path: "/",
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 86400 * 3,
      });
    } else {
      response.cookies.set("hiphim_maintenance_active", "false", {
        path: "/",
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0,
      });
    }

    return response;
  } catch (err: any) {
    console.error("Config save error:", err);
    return NextResponse.json(
      { success: false, error: "Lỗi lưu cấu hình" },
      { status: 500 }
    );
  }
}
