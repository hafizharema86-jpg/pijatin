import { NextResponse } from "next/server";
import { pool, ensureTables } from "@/lib/db";
import { sendOtpEmail } from "@/lib/mailer";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    await ensureTables();
    const { email } = await req.json();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, message: "Alamat email tidak valid" },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. Check if email already registered in users table
    const [existingUsers]: any = await pool.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [cleanEmail]
    );

    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json(
        { success: false, message: "Email ini sudah terdaftar. Silakan login." },
        { status: 409 }
      );
    }

    // 2. Check recent OTP requests (rate limit per email: at least 30s cooldown)
    const [recentOtps]: any = await pool.query(
      "SELECT createdAt FROM otp_verifications WHERE email = ? ORDER BY createdAt DESC LIMIT 1",
      [cleanEmail]
    );

    if (recentOtps && recentOtps.length > 0) {
      const lastCreated = new Date(recentOtps[0].createdAt).getTime();
      const diffSeconds = (Date.now() - lastCreated) / 1000;
      if (diffSeconds < 30) {
        return NextResponse.json(
          {
            success: false,
            message: `Harap tunggu ${Math.ceil(30 - diffSeconds)} detik sebelum meminta OTP baru`,
          },
          { status: 429 }
        );
      }
    }

    // 3. Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
    const id = crypto.randomUUID();

    // 4. Invalidate / delete previous OTPs for this email
    await pool.query("DELETE FROM otp_verifications WHERE email = ?", [cleanEmail]);

    // 5. Store new OTP record
    await pool.query(
      "INSERT INTO otp_verifications (id, email, otp, attempts, expiresAt) VALUES (?, ?, ?, 0, ?)",
      [id, cleanEmail, otp, expiresAt]
    );

    // 6. Send email via Nodemailer
    const mailResult = await sendOtpEmail(cleanEmail, otp);

    return NextResponse.json({
      success: true,
      message: "Kode OTP 6 digit berhasil dikirim ke email Anda",
      expiresIn: 300, // 5 menit (300 detik)
      devSimulated: (mailResult as any)?.simulated || false,
    });
  } catch (error: any) {
    console.error("send-otp error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Gagal mengirim kode OTP" },
      { status: 500 }
    );
  }
}

