import { NextRequest, NextResponse } from "next/server";
import { verifyP12Password } from "@/lib/pkcs12-validator";
import { beginAttempt, getClientIp } from "@/lib/auth-rate-limit";

const MAX_P12_FILE_BYTES = 256 * 1024; // 256 KB covers standard Apple .p12 certificates
const MAX_FORM_CONTENT_LENGTH = 512 * 1024;
const MAX_PASSWORD_LENGTH = 256;

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = await beginAttempt(`p12-verify:${ip}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          isP12: false,
          requiresPassword: false,
          isValid: false,
          error: "Quá nhiều yêu cầu kiểm tra chứng chỉ. Vui lòng thử lại sau ít phút.",
        },
        { status: 429 }
      );
    }

    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > MAX_FORM_CONTENT_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          isP12: false,
          requiresPassword: false,
          isValid: false,
          error: "Tệp chứng chỉ vượt quá giới hạn 256 KB",
        },
        { status: 413 }
      );
    }

    const formData = await req.formData();
    const p12File = formData.get("p12");
    const rawPassword = formData.get("password");
    const password = typeof rawPassword === "string" ? rawPassword : "";

    if (password.length > MAX_PASSWORD_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          isP12: false,
          requiresPassword: true,
          isValid: false,
          error: "Mật khẩu quá dài",
        },
        { status: 400 }
      );
    }

    if (!p12File || !(p12File instanceof Blob)) {
      return NextResponse.json(
        {
          success: false,
          isP12: false,
          requiresPassword: false,
          isValid: false,
          error: "Không tìm thấy tệp chứng chỉ .p12",
        },
        { status: 400 }
      );
    }

    if (p12File.size === 0 || p12File.size > MAX_P12_FILE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          isP12: false,
          requiresPassword: false,
          isValid: false,
          error: p12File.size === 0 ? "Tệp chứng chỉ rỗng" : "Tệp chứng chỉ vượt quá giới hạn 256 KB",
        },
        { status: p12File.size === 0 ? 400 : 413 }
      );
    }

    const arrayBuffer = await p12File.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = verifyP12Password(buffer, password);

    return NextResponse.json({
      success: true,
      isP12: result.isP12,
      requiresPassword: result.requiresPassword,
      isValid: result.isValid,
      reason: result.reason,
      error: result.error,
    });
  } catch (error: unknown) {
    console.error("Error verifying .p12 password:", error);
    return NextResponse.json(
      {
        success: false,
        isP12: false,
        requiresPassword: false,
        isValid: false,
        error: "Lỗi xử lý kiểm tra chứng chỉ",
      },
      { status: 500 }
    );
  }
}
