import { NextResponse } from "next/server";

const ANDROID_APK_URL =
  "https://expo.dev/artifacts/eas/Ks1hH1Stya9KDKXE6l3XfQGUKDdM3vjbJJmna1_b5f4.apk";

export async function GET() {
  return NextResponse.redirect(ANDROID_APK_URL, {
    status: 302,
    headers: {
      "Cache-Control": "public, max-age=300",
    },
  });
}
