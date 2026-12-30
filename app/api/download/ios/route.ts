import { NextResponse } from "next/server";

const IOS_IPA_URL =
  "https://expo.dev/artifacts/eas/6ahM1Trwhg6kUcIHiO2Bt-j60VPaxwqo1doGY24SvAQ.ipa";

export async function GET() {
  return NextResponse.redirect(IOS_IPA_URL, {
    status: 302,
    headers: {
      "Cache-Control": "public, max-age=300",
    },
  });
}
