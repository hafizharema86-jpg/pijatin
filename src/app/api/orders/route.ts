import { NextResponse } from "next/server";
import { pool, ensureTables } from "@/lib/db";
import crypto from "crypto";

export async function GET() {
  try {
    await ensureTables();
    const [orders]: any = await pool.query(
      "SELECT * FROM orders ORDER BY createdAt DESC"
    );

    const [items]: any = await pool.query(
      "SELECT * FROM order_items"
    );

    const itemsByOrder: Record<string, any[]> = {};
    for (const item of items) {
      if (!itemsByOrder[item.orderId]) {
        itemsByOrder[item.orderId] = [];
      }
      itemsByOrder[item.orderId].push(item);
    }

    const data = orders.map((o: any) => ({
      id: o.id,
      customerName: o.customerName || "Customer",
      title: itemsByOrder[o.id]?.[0]?.title || "Full Body Massage",
      therapist: o.therapistName || "Terapis Mita",
      therapistGender: o.therapistGender || "Perempuan",
      date: o.scheduledDate,
      time: o.scheduledTime,
      status: o.status,
      paymentStatus: o.paymentStatus,
      price: o.totalAmount,
      formattedPrice: `Rp${Number(o.totalAmount).toLocaleString("id-ID")}`,
      address: o.addressDetail,
      paymentMethod: o.paymentMethod,
      accountNumber: o.accountNumber,
      proofUrl: o.proofUrl,
      imgUrl: itemsByOrder[o.id]?.[0]?.imgUrl || "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
      items: itemsByOrder[o.id] || [],
    }));

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Gagal mengambil data pesanan" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await ensureTables();
    const body = await req.json();

    const orderId = body.id || `A7X${Math.floor(1000 + Math.random() * 9000)}`;
    const userId = body.userId || null;
    const customerName = body.customerName || "Customer";
    const therapistName = body.therapistName || "Terapis Mita";
    const therapistGender = body.therapistGender || "Perempuan";
    const status = body.status || "Menunggu Verifikasi";
    const totalAmount = Number(body.totalAmount) || 0;
    const paymentMethod = body.paymentMethod || "BCA Virtual Account";
    const paymentStatus = body.paymentStatus || "Belum Lunas";
    const accountNumber = body.accountNumber || null;
    const accountHolder = body.accountHolder || null;
    const proofUrl = body.proofUrl || null;
    const scheduledDate = body.date || "Hari Ini";
    const scheduledTime = body.time || "09.00 - Selesai";
    const addressDetail = body.address || "";
    const notes = body.notes || "";

    const items = body.items || [];

    // Insert order into MySQL
    await pool.query(
      `INSERT INTO orders 
      (id, userId, customerName, therapistName, therapistGender, status, totalAmount, paymentMethod, paymentStatus, accountNumber, accountHolder, proofUrl, scheduledDate, scheduledTime, addressDetail, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        userId,
        customerName,
        therapistName,
        therapistGender,
        status,
        totalAmount,
        paymentMethod,
        paymentStatus,
        accountNumber,
        accountHolder,
        proofUrl,
        scheduledDate,
        scheduledTime,
        addressDetail,
        notes,
      ]
    );

    // Insert order items
    for (const item of items) {
      const itemId = crypto.randomUUID();
      const addonsStr = Array.isArray(item.addons) ? item.addons.join(", ") : (item.addons || null);
      await pool.query(
        `INSERT INTO order_items
        (id, orderId, serviceId, title, therapistGender, duration, durationMinutes, addons, addonsDurationMinutes, price, quantity, imgUrl)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          itemId,
          orderId,
          item.serviceId || null,
          item.title || "Layanan Pijat",
          item.therapistGender || therapistGender,
          item.duration || "60 Menit",
          item.durationMinutes || null,
          addonsStr,
          item.addonsDurationMinutes || null,
          Number(item.price) || 0,
          Number(item.quantity) || 1,
          item.imageUrl || item.imgUrl || null,
        ]
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: orderId,
        customerName,
        totalAmount,
        paymentMethod,
        accountNumber,
        proofUrl,
        status,
        paymentStatus,
      },
      message: "Pesanan dan bukti pembayaran berhasil disimpan!",
    });
  } catch (error: any) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Gagal membuat pesanan" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    await ensureTables();
    const body = await req.json();
    const { id, status, therapistName } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Order ID wajib diisi" },
        { status: 400 }
      );
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (status) {
      updates.push("status = ?");
      values.push(status);
    }
    if (therapistName) {
      updates.push("therapistName = ?");
      values.push(therapistName);
    }

    if (updates.length > 0) {
      values.push(id);
      await pool.query(
        `UPDATE orders SET ${updates.join(", ")} WHERE id = ?`,
        values
      );
    }

    return NextResponse.json({
      success: true,
      message: "Status pesanan berhasil diperbarui",
    });
  } catch (error: any) {
    console.error("PATCH /api/orders error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Gagal memperbarui pesanan" },
      { status: 500 }
    );
  }
}
