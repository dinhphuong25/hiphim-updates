import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DEFAULT_IPA_URL = "https://expo.dev/artifacts/eas/6ahM1Trwhg6kUcIHiO2Bt-j60VPaxwqo1doGY24SvAQ.ipa";
const ALLOWED_IPA_PATTERN = /^https:\/\/expo\.dev\/artifacts\/eas\/[A-Za-z0-9_-]+\.ipa$/;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  // Only first-party EAS builds can be distributed through this domain
  const requestedIpa = searchParams.get("ipa") || "";
  const ipaUrl = escapeXml(ALLOWED_IPA_PATTERN.test(requestedIpa) ? requestedIpa : DEFAULT_IPA_URL);
  const title = escapeXml((searchParams.get("title") || "Hi Phim").slice(0, 64));
  const bundleId = escapeXml((searchParams.get("bundleId") || "com.hiphim.app").replace(/[^A-Za-z0-9.-]/g, "").slice(0, 128) || "com.hiphim.app");
  const version = escapeXml((searchParams.get("version") || "1.0.0").replace(/[^0-9.]/g, "").slice(0, 32) || "1.0.0");

  // Construct absolute icon URL
  const origin = request.nextUrl.origin || "https://hiphim.one";
  const iconUrl = escapeXml(`${origin}/icon-192.png`);

  // Apple OTA Manifest XML Plist template
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>items</key>
    <array>
        <dict>
            <key>assets</key>
            <array>
                <dict>
                    <key>kind</key>
                    <string>software-package</string>
                    <key>url</key>
                    <string>${ipaUrl}</string>
                </dict>
                <dict>
                    <key>kind</key>
                    <string>display-image</string>
                    <key>needs-shine</key>
                    <true/>
                    <key>url</key>
                    <string>${iconUrl}</string>
                </dict>
                <dict>
                    <key>kind</key>
                    <string>full-size-image</string>
                    <key>needs-shine</key>
                    <true/>
                    <key>url</key>
                    <string>${iconUrl}</string>
                </dict>
            </array>
            <key>metadata</key>
            <dict>
                <key>bundle-identifier</key>
                <string>${bundleId}</string>
                <key>bundle-version</key>
                <string>${version}</string>
                <key>kind</key>
                <string>software</string>
                <key>title</key>
                <string>${title}</string>
            </dict>
        </dict>
    </array>
</dict>
</plist>`;

  return new NextResponse(manifest, {
    status: 200,
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
