import { NextRequest, NextResponse } from "next/server";

const ALLOWED_IMAGE_HOSTS = new Set([
  "phimimg.com",
  "img.phimapi.com",
  "img.ophim.live",
  "img.ophim1.com",
  "img.ophim.cc",
  "img.ophim5.com",
  "phim.nguonc.com",
]);

/**
 * First-party image proxy for Vercel (serves `/_img` via Next.js rewrite),
 * enforcing the same HTTPS host allowlist as `custom-worker.mjs`.
 */
export async function GET(request: NextRequest) {
  const rawSource = request.nextUrl.searchParams.get("u");
  if (!rawSource) {
    return new NextResponse("Missing image URL", { status: 400 });
  }

  let parsedSource: URL;
  try {
    parsedSource = new URL(rawSource);
  } catch {
    return new NextResponse("Invalid image URL", { status: 400 });
  }

  if (
    parsedSource.protocol !== "https:" ||
    !ALLOWED_IMAGE_HOSTS.has(parsedSource.hostname.toLowerCase())
  ) {
    return new NextResponse("Forbidden image origin", { status: 403 });
  }

  try {
    const upstreamRes = await fetch(parsedSource.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; HiPhimImageProxy/1.0)",
        Accept: "image/avif,image/webp,image/*,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(8000),
    });

    const contentType = (upstreamRes.headers.get("content-type") || "").toLowerCase();
    if (!upstreamRes.ok || !contentType.startsWith("image/")) {
      return new NextResponse("Upstream image unavailable", {
        status: upstreamRes.ok ? 502 : upstreamRes.status,
      });
    }

    return new NextResponse(upstreamRes.body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=2592000",
        "CDN-Cache-Control": "public, max-age=2592000",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Image fetch failed", { status: 502 });
  }
}
