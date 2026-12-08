import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, message: "File bukti pembayaran wajib diunggah" },
        { status: 400 }
      );
    }

    // Validate type (image only)
    const validMimeTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
    if (!validMimeTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: "Format file harus JPG, JPEG, PNG, atau WEBP" },
        { status: 400 }
      );
    }

    // Validate size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, message: "Ukuran file maksimal 5MB" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Extension
    const originalExt = path.extname(file.name) || ".jpg";
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    const filename = `proof-${uniqueSuffix}${originalExt}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads", "proofs");
    const filePath = path.join(uploadDir, filename);

    await writeFile(filePath, buffer);

    const fileUrl = `/uploads/proofs/${filename}`;

    return NextResponse.json({
      success: true,
      url: fileUrl,
      filename,
      message: "Bukti transfer berhasil diunggah",
    });
  } catch (error: any) {
    console.error("Upload proof error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Gagal mengunggah file bukti pembayaran" },
      { status: 500 }
    );
  }
}

