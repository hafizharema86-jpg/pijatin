import { NextResponse } from "next/server";
import { pool, ensureTables } from "@/lib/db";

export async function POST(req: Request) {
  try {
    await ensureTables();
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, message: "Email dan kode OTP wajib diisi" },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    const [otpRows]: any = await pool.query(
      "SELECT * FROM otp_verifications WHERE email = ? ORDER BY createdAt DESC LIMIT 1",
      [cleanEmail]
    );

    if (!otpRows || otpRows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Kode OTP tidak ditemukan atau belum diminta" },
        { status: 400 }
      );
    }

    const otpRecord = otpRows[0];

    // Check brute force limit
    if (otpRecord.attempts >= 5) {
      return NextResponse.json(
        {
          success: false,
          message: "Terlalu banyak percobaan salah (maksimal 5 kali). Silakan minta kode baru.",
        },
        { status: 429 }
      );
    }

    // Check expiration (5 minutes)
    const now = new Date();
    const expiresAt = new Date(otpRecord.expiresAt);
    if (now > expiresAt) {
      return NextResponse.json(
        { success: false, message: "Kode OTP telah kadaluarsa (lebih dari 5 menit)" },
        { status: 400 }
      );
    }

    // Check OTP match
    if (otpRecord.otp !== String(otp).trim()) {
      const nextAttempts = otpRecord.attempts + 1;
      await pool.query(
        "UPDATE otp_verifications SET attempts = ? WHERE id = ?",
        [nextAttempts, otpRecord.id]
      );
      const remaining = 5 - nextAttempts;
      return NextResponse.json(
        {
          success: false,
          message: `Kode OTP salah. Sisa kesempatan: ${remaining > 0 ? remaining : 0} kali.`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Kode OTP valid!",
    });
  } catch (error: any) {
    console.error("verify-otp error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Gagal memverifikasi OTP" },
      { status: 500 }
    );
  }
}

