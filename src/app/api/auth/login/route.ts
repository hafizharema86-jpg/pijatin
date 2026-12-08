import { NextResponse } from "next/server";
import { pool, ensureTables } from "@/lib/db";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    await ensureTables();
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email dan kata sandi wajib diisi" },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // Query user by email
    const [rows]: any = await pool.query(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [cleanEmail]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Email belum terdaftar" },
        { status: 404 }
      );
    }

    const user = rows[0];

    // Check password: first try bcrypt compare, if not matched try plain text (for backward compatibility)
    let isMatch = false;
    try {
      isMatch = await bcrypt.compare(password, user.password);
    } catch {
      isMatch = false;
    }

    if (!isMatch && user.password === password) {
      isMatch = true;
    }

    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "Kata sandi salah" },
        { status: 401 }
      );
    }

    const { password: _, ...userWithoutPass } = user;

    return NextResponse.json({
      success: true,
      data: userWithoutPass,
      message: "Login berhasil",
    });
  } catch (error: any) {
    console.error("login error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Server error" },
      { status: 500 }
    );
  }
}
