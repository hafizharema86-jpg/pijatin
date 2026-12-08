import { NextResponse } from "next/server";
import { pool, ensureTables } from "@/lib/db";
import bcrypt from "bcrypt";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    await ensureTables();
    const { name, email, password, phone, nik, gender, otp } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: "Nama, email, dan password wajib diisi" },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. If OTP is provided, verify it first
    if (otp !== undefined && otp !== null && otp !== "") {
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

      // Check brute force attempts limit (maksimal 5x salah)
      if (otpRecord.attempts >= 5) {
        return NextResponse.json(
          {
            success: false,
            message: "Terlalu banyak percobaan salah. Silakan minta kode OTP baru.",
          },
          { status: 429 }
        );
      }

      // Check expiration (5 menit)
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

      // Valid OTP: delete OTP record
      await pool.query("DELETE FROM otp_verifications WHERE email = ?", [cleanEmail]);
    }

    // 2. Check if user already exists
    const [existing]: any = await pool.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [cleanEmail]
    );

    if (existing && existing.length > 0) {
      return NextResponse.json(
        { success: false, message: "Email sudah terdaftar" },
        { status: 409 }
      );
    }

    // 3. Hash password using bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = crypto.randomUUID();

    // 4. Insert user into MySQL
    await pool.query(
      `INSERT INTO users (id, name, email, password, phone, nik, gender, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'CUSTOMER')`,
      [userId, name.trim(), cleanEmail, hashedPassword, phone || null, nik || null, gender || null]
    );

    const userPayload = {
      id: userId,
      name: name.trim(),
      email: cleanEmail,
      phone: phone || null,
      nik: nik || null,
      gender: gender || null,
      role: "CUSTOMER",
    };

    return NextResponse.json(
      {
        success: true,
        data: userPayload,
        message: "Pendaftaran berhasil! Silakan masuk.",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("register error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
