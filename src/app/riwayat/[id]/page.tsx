"use client";

import React, { useMemo, useState, useEffect, Suspense } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Calendar,
  Clock,
  User,
  CreditCard,
  MessageCircle,
  Star,
  Check
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart, OrderItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import CancelSuccessIllustration from "@/components/CancelSuccessIllustration";
import { getScheduleOverdueStatus } from "@/lib/therapistOrderStore";

/** Format number to Rp */
function formatRp(n: number) {
  return `Rp ${n.toLocaleString("id-ID")}`;
}

function DetailRiwayatContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const fromSource = searchParams.get("from");
  const { orders, cancelOrder } = useCart();
  const { isLoggedIn, user } = useAuth();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // Helper navigasi kembali sesuai halaman asal (Terapis vs Customer)
  const handleBackNavigation = () => {
    if (fromSource === "terapis") {
      router.push("/terapis/layanan-selengkapnya");
    } else {
      router.push("/riwayat");
    }
  };

  const orderId = params?.id as string;
  const [isCancelSuccess, setIsCancelSuccess] = useState(false);

  const rawOrder: OrderItem | undefined = useMemo(
    () => orders.find((o) => o.id === orderId),
    [orders, orderId]
  );

  // Status dinamis tersinkronisasi dengan terapis
  const therapistMeta = useMemo(() => {
    if (typeof window !== "undefined") {
      try {
        const metaStr = localStorage.getItem("pijatin_therapist_orders_meta");
        if (metaStr) {
          const meta = JSON.parse(metaStr);
          return meta[orderId] || null;
        }
      } catch {
        // ignore
      }
    }
    return null;
  }, [orderId]);

  const order: OrderItem | undefined = useMemo(() => {
    if (!rawOrder) return undefined;
    const baseOrder = therapistMeta?.status ? { ...rawOrder, status: therapistMeta.status } : rawOrder;
    const overdue = getScheduleOverdueStatus(baseOrder.date, baseOrder.time, therapistMeta);
    if (overdue.isAutoCancelled && baseOrder.status !== "Selesai") {
      return { ...baseOrder, status: "Dibatalkan", paymentStatus: "Refund 100%" };
    }
    return baseOrder;
  }, [rawOrder, therapistMeta]);

  // State Rating / Ulasan Modal
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingFeedback, setRatingFeedback] = useState("");
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  // Cek apakah order ini sudah pernah diberi rating
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const storedReviews = localStorage.getItem("pijatin_order_reviews");
        if (storedReviews) {
          const parsed = JSON.parse(storedReviews);
          if (parsed[orderId]) {
            setRatingSubmitted(true);
            setRatingStars(parsed[orderId].rating || 5);
            setRatingFeedback(parsed[orderId].feedback || "");
          }
        }
      } catch {
        // ignore
      }
    }
  }, [orderId]);

  const handleSubmitRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      try {
        const storedReviews = localStorage.getItem("pijatin_order_reviews") || "{}";
        const parsed = JSON.parse(storedReviews);
        parsed[orderId] = {
          rating: ratingStars,
          feedback: ratingFeedback,
          date: new Date().toLocaleDateString("id-ID"),
        };
        localStorage.setItem("pijatin_order_reviews", JSON.stringify(parsed));
      } catch (err) {
        console.error(err);
      }
    }
    setRatingSubmitted(true);
    setShowRatingModal(false);
  };

  // Counts for Pemesan section
  const lakiCount = useMemo(
    () => order?.items?.filter((i) => i.therapistGender === "Laki-Laki").length ?? 0,
    [order]
  );
  const perempuanCount = useMemo(
    () => order?.items?.filter((i) => i.therapistGender === "Perempuan").length ?? 0,
    [order]
  );
  const totalAddons = useMemo(
    () => order?.items?.reduce((sum, i) => sum + (i.addons?.length ?? 0), 0) ?? 0,
    [order]
  );

  // Status badge styling
  const statusBadgeClass = (status: string) => {
    switch (status) {
      case "Selesai":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case "Menunggu Verifikasi":
        return "bg-blue-50 text-blue-700 border border-blue-200";
      case "Dibatalkan":
        return "bg-red-50 text-red-700 border border-red-200";
      default:
        return "bg-teal-50 text-[#086358] border border-teal-200";
    }
  };

  // Payment status
  const paymentStatusText = order?.paymentStatus ?? "Menunggu";
  const paymentStatusClass =
    paymentStatusText === "Lunas"
      ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
      : paymentStatusText === "Refund 100%"
        ? "bg-blue-100 text-blue-700 border border-blue-200"
        : paymentStatusText === "Belum Lunas"
          ? "bg-red-100 text-red-700 border border-red-200"
          : "bg-amber-100 text-amber-700 border border-amber-200";

  // WhatsApp share link
  const waText = encodeURIComponent(
    `Halo Pijat.In, saya ingin menanyakan pesanan saya dengan ID ${orderId}.`
  );
  const waLink = `https://wa.me/6281234567890?text=${waText}`;

  const isWaitingPayment =
    order?.paymentStatus === "Menunggu Verifikasi" ||
    order?.paymentStatus === "Belum Lunas" ||
    order?.paymentStatus === "Menunggu" ||
    order?.status === "Menunggu Verifikasi" ||
    order?.status === "Menunggu";

  if (!order) {
    return (
      <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
        <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
          {/* Header */}
          <div className="bg-[#086358] text-white shrink-0">
            <IPhoneStatusBar theme="light" time="9:41" />
            <div className="pt-2 pb-3 px-4 flex items-center">
              <button
                onClick={() => router.back()}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
              <h1 className="text-sm font-semibold tracking-wide ml-2">Detail Riwayat</h1>
            </div>
          </div>

          {/* Not Found */}
          <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center">
              <CreditCard className="w-8 h-8 text-neutral-400" />
            </div>
            <p className="text-sm font-semibold text-neutral-700">Pesanan tidak ditemukan</p>
            <p className="text-xs text-neutral-400">ID: {orderId}</p>
            <button
              onClick={handleBackNavigation}
              className="mt-2 px-6 py-2.5 bg-[#086358] text-white text-xs font-semibold rounded-xl active:scale-95 transition-all cursor-pointer"
            >
              Kembali
            </button>
          </div>
        </main>
      </div>
    );
  }

  const grandTotal = order.price;

  if (isCancelSuccess) {
    return (
      <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
        {/* Mobile Device Container */}
        <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
          {/* Top Dark Teal Header Bar */}
          <div className="bg-[#086358] text-white shrink-0">
            <IPhoneStatusBar theme="light" time="9:41" />
            <div className="pt-2 pb-3.5 px-4 flex items-center">
              <button
                onClick={() => router.push("/riwayat")}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center"
                aria-label="Kembali"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
              <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
                Ajukan Pembatalan
              </h1>
            </div>
          </div>

          {/* Full Page Cancel Confirmation Screen */}
          <div className="flex-1 flex flex-col items-center justify-between px-6 pt-10 pb-16 animate-in fade-in duration-200">
            <div className="w-full flex flex-col items-center flex-1 justify-center">
              {/* Illustration */}
              <div className="w-64 h-64 flex items-center justify-center mb-6">
                <CancelSuccessIllustration />
              </div>

              {/* Confirmation Text */}
              <p className="text-xs text-neutral-800 text-center leading-relaxed max-w-[280px]">
                Pengajuan pembatalan berhasil dilakukan. Kami akan segera mengkonfirmasi pengajuan anda dalam waktu maksimal 1 jam.
              </p>
            </div>

            {/* Bottom Kembali Button */}
            <div className="w-full flex justify-center pt-6">
              <button
                type="button"
                onClick={() => router.push("/riwayat")}
                className="w-40 py-2.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-semibold rounded-full shadow-sm transition-all text-center cursor-pointer"
              >
                Kembali
              </button>
            </div>
          </div>

          {/* iOS Home Indicator Bar */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-[#f5f5f5] text-neutral-800 select-none">

        {/* ── TOP HEADER ── */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />
          <div className="pt-2 pb-3 px-4 flex items-center justify-between">
            <button
              onClick={handleBackNavigation}
              className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>
            <h1 className="text-sm font-semibold tracking-wide">Detail Riwayat</h1>
            {/* Chat icon */}
            <button
              type="button"
              onClick={() => router.push(`/riwayat/${order.id}/chat`)}
              className="p-1 -mr-1 hover:opacity-80 active:scale-95 transition-all cursor-pointer"
              aria-label="Chat dengan Terapis"
            >
              <MessageCircle className="w-5 h-5 text-green-400 fill-green-400 stroke-none" />
            </button>
          </div>
        </div>

        {/* ── SCROLLABLE CONTENT ── */}
        <div className="flex-1 overflow-y-auto pb-28 bg-white">

          {/* ── TEAL TOP SECTION: PERINGATAN CARD + CUSTOMER NAME ── */}
          <div className="bg-[#2B8579] px-4 pt-3 pb-7">
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <h2 className="text-[11px] font-bold text-neutral-900 text-center">
                Peringatan
              </h2>
              <p className="text-[9.5px] text-neutral-600 leading-relaxed mt-2">
                Batas waktu maksimal untuk pembatalan atau perubahan jadwal adalah 2 jam sebelum sesi layanan dimulai.
              </p>
              <div className="mt-2.5 flex items-center justify-between gap-2 text-[9.5px]">
                <span className="text-neutral-600">Batas waktu</span>
                <span className="font-medium text-neutral-800 underline">
                  {order.date} {order.time ? `• ${order.time}` : ""}
                </span>
              </div>
              <div className="mt-1.5 flex justify-end">
                <button
                  type="button"
                  onClick={() => router.push("/pedoman")}
                  className="text-[9px] font-bold text-neutral-900 hover:underline cursor-pointer"
                >
                  Pelajari Lebih Lanjut
                </button>
              </div>
            </div>

            <p className="text-xs font-semibold text-white mt-3.5 px-1">
              {user?.name ?? "Customer"}
            </p>
          </div>

          {/* ── UNIFIED WHITE DETAIL CARD ── */}
          <div className="mx-3 -mt-4 bg-white rounded-2xl p-4 shadow-md border border-neutral-100 space-y-4 relative z-10">
            {(() => {
              const overdue = getScheduleOverdueStatus(order.date, order.time, therapistMeta);
              if (overdue.isAutoCancelled && order.status !== "Dibatalkan" && order.status !== "Selesai") {
                return (
                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-[10px] text-red-700 leading-relaxed">
                    <span className="font-bold block">Pesanan Dibatalkan Otomatis (Terapis Tidak Tersedia)</span>
                    Jadwal mulai telah terlewat lebih dari 1 jam tanpa terapis. Dana akan dikembalikan penuh (<strong>Refund 100%</strong>).
                  </div>
                );
              }
              if (overdue.isGracePeriod && order.status !== "Dibatalkan" && order.status !== "Selesai") {
                return (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[10px] text-amber-800 leading-relaxed space-y-1.5">
                    <p>
                      <span className="font-bold">Jadwal mulai terlewat {overdue.minutesPast} menit</span> dan terapis belum ditemukan. Anda dapat mengubah jadwal secara <strong>Gratis (Rp 0)</strong> atau membatalkan dengan <strong>Refund 100%</strong>.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => router.push(`/riwayat/${order.id}/ubah-jadwal?free=true`)}
                        className="px-2.5 py-1 rounded-lg bg-[#086358] text-white font-bold text-[9.5px] cursor-pointer"
                      >
                        Ubah Jadwal (Gratis)
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCancelConfirm(true)}
                        className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold text-[9.5px] cursor-pointer"
                      >
                        Batalkan (Refund 100%)
                      </button>
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {/* Header Logo Infinity + Status + ID Pesanan */}
            <div>
              <div className="flex items-center justify-between">
                <svg className="w-8 h-4 text-[#086358]" viewBox="0 0 60 30" fill="none">
                  <path
                    d="M16 6 C9 6 4 10.5 4 15 C4 19.5 9 24 16 24 C23 24 27 19.5 30 15 C33 10.5 37 6 44 6 C51 6 56 10.5 56 15 C56 19.5 51 24 44 24 C37 24 33 19.5 30 15 C27 10.5 23 6 16 6 Z"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-[10px] font-medium text-[#1FA892]">
                  {order.status === "Diproses" ? "Dijadwalkan" : order.status}
                </span>
              </div>

              <p className="text-[10.5px] font-semibold text-[#1E7B70] mt-1">
                ID Pesanan {order.id}
              </p>

              <p className="text-[11.5px] font-bold text-neutral-900 mt-2">
                {(() => {
                  if (order.status === "Diproses") return "Pesanan sudah kami jadwalkan";
                  if (order.status === "Selesai") return "Pesanan telah selesai";
                  if (order.status === "Menunggu Verifikasi") return "Menunggu verifikasi pembayaran";
                  if (order.status === "Menunggu") return "Menunggu terapis mengambil pesanan";
                  if (order.status === "Dibatalkan") return "Pesanan dibatalkan";
                  return order.status;
                })()}
              </p>
              <p className="text-[10px] text-neutral-700 mt-0.5">
                {order.paymentStatus?.toLowerCase().includes("lunas")
                  ? "Anda sudah melunasi tagihan"
                  : `Status pembayaran: ${paymentStatusText}`}
              </p>

              {/* Progress Multi-Terapis jika ada 2 terapis */}
              {therapistMeta && therapistMeta.totalTherapistsNeeded === 2 && (
                <div className="mt-2 pt-2 border-t border-neutral-100 flex flex-col gap-1 text-[9.5px]">
                  <div className="flex items-center justify-between text-neutral-600">
                    <span>Terapis 1 ({therapistMeta.therapist1 || "Mencari..."}):</span>
                    <span className={`font-bold ${
                      therapistMeta.statusTherapist1 === "Selesai"
                        ? "text-emerald-700"
                        : therapistMeta.therapist1
                        ? "text-[#086358]"
                        : "text-amber-600"
                    }`}>
                      {therapistMeta.statusTherapist1 === "Selesai"
                        ? "Selesai"
                        : therapistMeta.therapist1
                        ? "Menuju Lokasi"
                        : "Menunggu Terapis"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-neutral-600">
                    <span>Terapis 2 ({therapistMeta.therapist2 || "Mencari..."}):</span>
                    <span className={`font-bold ${
                      therapistMeta.statusTherapist2 === "Selesai"
                        ? "text-emerald-700"
                        : therapistMeta.therapist2
                        ? "text-[#086358]"
                        : "text-amber-600"
                    }`}>
                      {therapistMeta.statusTherapist2 === "Selesai"
                        ? "Selesai"
                        : therapistMeta.therapist2
                        ? "Menuju Lokasi"
                        : "Menunggu Terapis"}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* ── JADWAL ── */}
            <div className="space-y-1.5">
              <h3 className="text-[11px] font-bold text-neutral-900">Jadwal</h3>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-600">Tanggal</span>
                <span className="font-medium text-neutral-800">{order.date}</span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-600">Waktu</span>
                <span className="font-medium text-neutral-800">
                  {order.time ?? "09:00 – Selesai"}
                </span>
              </div>
            </div>

            {/* ── ALAMAT UTAMA ── */}
            <div className="space-y-1">
              <h3 className="text-[11px] font-bold text-neutral-900">Alamat Utama</h3>
              <p className="text-[10px] text-neutral-700 leading-relaxed">{order.address}</p>
            </div>

            {/* ── LAYANAN ── */}
            {order.items && order.items.length > 0 && (
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-bold text-neutral-900">Layanan</h3>
                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[10px]">
                        <span className="text-neutral-800">
                          {item.title}
                          {item.qty > 1 && <span className="text-neutral-500"> x{item.qty}</span>}
                        </span>
                        <span className="text-neutral-600 shrink-0">
                          {item.duration || "60 menit"}
                        </span>
                      </div>
                      {item.addons && item.addons.length > 0 && (
                        <div className="flex items-center justify-between gap-2 text-[10px] text-neutral-600">
                          <span>{item.addons.join(", ")}</span>
                          <span className="shrink-0">
                            {item.addonsDurationMinutes ? `${item.addonsDurationMinutes} menit` : ""}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── PEMESAN ── */}
            <div className="space-y-1.5">
              <h3 className="text-[11px] font-bold text-neutral-900">Pemesan</h3>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-700">
                  {user?.name ?? "Customer"}
                </span>
                <span className="text-neutral-600">Customer</span>
              </div>
              {lakiCount > 0 && (
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-neutral-700">({lakiCount}) Laki-laki</span>
                  <span className="text-neutral-600">Terapis</span>
                </div>
              )}
              {perempuanCount > 0 && (
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-neutral-700">({perempuanCount}) Perempuan</span>
                  <span className="text-neutral-600">Terapis</span>
                </div>
              )}
              {totalAddons > 0 && (
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-neutral-700">({totalAddons}) Layanan Tambahan</span>
                  <span className="text-neutral-600">Tambahan</span>
                </div>
              )}
            </div>

            {/* ── DETAIL HARGA ── */}
            <div className="space-y-1.5">
              <h3 className="text-[11px] font-bold text-neutral-900">Detail Harga</h3>
              {order.items && order.items.map((item, idx) => {
                const baseP = item.basePrice ?? item.price;
                const addP = item.addonsPrice ?? 0;
                const lineTotal = (baseP + addP) * item.qty;
                return (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="text-neutral-700 flex-1 truncate">{item.title}</span>
                      <span className="text-neutral-500">x{item.qty}</span>
                      <span className="font-medium text-neutral-800 min-w-[70px] text-right">
                        {formatRp(lineTotal)}
                      </span>
                    </div>
                    {addP > 0 && (
                      <p className="text-[9px] text-neutral-400">
                        Layanan Tambahan: +{formatRp(addP * item.qty)}
                      </p>
                    )}
                  </div>
                );
              })}
              <div className="pt-1 flex items-center justify-between text-[10.5px]">
                <span className="font-bold text-neutral-900">Total Harga</span>
                <span className="font-bold text-neutral-900">{formatRp(grandTotal)}</span>
              </div>
            </div>

            {/* ── PEMBAYARAN ── */}
            <div className="space-y-1.5">
              <h3 className="text-[11px] font-bold text-neutral-900">Pembayaran</h3>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-600">Nama Pengirim</span>
                <span className="font-medium text-neutral-800">{user?.name ?? "Customer"}</span>
              </div>
              {order.accountNumber && (
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-neutral-600">Nomor Rekening</span>
                  <span className="font-medium text-neutral-800">{order.accountNumber}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-600">Metode Pembayaran</span>
                <span className="font-medium text-neutral-800">{order.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-600">Status Pembayaran</span>
                <span className={`font-semibold ${
                  order.paymentStatus?.toLowerCase().includes("lunas") ? "text-[#84CC16]" : "text-amber-600"
                }`}>
                  {paymentStatusText}
                </span>
              </div>

              {/* Detail Transfer Balik Refund ke Rekening Customer */}
              {order.status === "Dibatalkan" &&
                !order.paymentMethod.toLowerCase().includes("tunai") &&
                !order.paymentMethod.toLowerCase().includes("cash") && (
                  <div className="mt-2 space-y-1 bg-blue-50/70 rounded-xl p-2.5 border border-blue-100">
                    <p className="text-[10px] font-bold text-blue-800">
                      Detail Pengembalian Dana (Transfer Balik)
                    </p>
                    <div className="flex items-center justify-between text-[9.5px] text-blue-700">
                      <span>Tujuan Refund</span>
                      <span className="font-semibold">{order.paymentMethod}</span>
                    </div>
                    <div className="flex items-center justify-between text-[9.5px] text-blue-700">
                      <span>Nominal Refund (100%)</span>
                      <span className="font-bold">{formatRp(grandTotal)}</span>
                    </div>
                    <p className="text-[9px] text-blue-600 pt-0.5">
                      Dana ditransfer balik ke rekening/e-wallet asal Anda (estimasi maks. 1×24 jam).
                    </p>
                  </div>
                )}

              {/* Action Upload Bukti / Bayar Sekarang jika belum lunas / masih menunggu verifikasi */}
              {isWaitingPayment && (
                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-[10px] text-neutral-500">Bukti Pembayaran</span>
                  <button
                    onClick={() => router.push(`/pembayaran?step=nota&orderId=${order.id}`)}
                    className="text-[10px] font-bold text-[#086358] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {order.proofUrl ? "Lihat / Ganti Bukti" : "Upload Bukti Transfer"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom spacer */}
          <div className="h-4" />
        </div>

        {/* ── BOTTOM ACTION BUTTONS ── */}
        {order.status === "Selesai" ? (
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-neutral-100 px-4 py-3 pb-6 space-y-2">
            {ratingSubmitted ? (
              <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex items-center gap-1.5">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${star <= ratingStars ? "text-amber-400 fill-amber-400" : "text-neutral-300"
                          }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800">
                    Ulasan Anda Terkirim
                  </span>
                </div>
                <button
                  onClick={() => router.push(`/riwayat/${order.id}/ulasan`)}
                  className="text-[10px] font-semibold text-[#086358] underline cursor-pointer"
                >
                  Edit Ulasan
                </button>
              </div>
            ) : (
              <button
                onClick={() => router.push(`/riwayat/${order.id}/ulasan`)}
                className="w-full py-2.5 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                <span>Beri Penilaian & Ulasan Terapis</span>
              </button>
            )}

            {/* Tombol Laporkan Kendala */}
            <button
              onClick={() => router.push(`/riwayat/${order.id}/laporkan`)}
              className="w-full py-2 border border-red-200 hover:bg-red-50 text-red-600 text-xs font-semibold rounded-xl active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <AlertCircle className="w-3.5 h-3.5 text-red-500" />
              <span>Laporkan Kendala Layanan</span>
            </button>
          </div>
        ) : order.status !== "Dibatalkan" ? (
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-neutral-100 px-4 py-3 pb-6 flex flex-col gap-2">
            {isWaitingPayment && (
              <button
                onClick={() => router.push(`/pembayaran?step=nota&orderId=${order.id}`)}
                className="w-full py-2.5 bg-[#086358] hover:bg-[#06524a] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CreditCard className="w-4 h-4 text-emerald-200" />
                <span>{order.proofUrl ? "Lihat Nota / Ganti Bukti Pembayaran" : "Bayar Sekarang / Upload Bukti Transfer"}</span>
              </button>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelConfirm(true)}
                className="flex-1 py-2.5 border border-red-300 text-red-500 text-xs font-semibold rounded-xl hover:bg-red-50 active:scale-95 transition-all cursor-pointer"
              >
                Batalkan
              </button>
              <button
                onClick={() => router.push(`/riwayat/${order.id}/ubah-jadwal`)}
                className={`flex-1 py-2.5 text-xs font-semibold rounded-xl active:scale-95 transition-all cursor-pointer ${
                  isWaitingPayment
                    ? "border border-[#086358] text-[#086358] hover:bg-teal-50"
                    : "bg-[#086358] text-white hover:bg-[#06524a]"
                }`}
              >
                Ubah Jadwal
              </button>
            </div>
          </div>
        ) : null}

        {/* ── MODAL BERI RATING & ULASAN ── */}
        {showRatingModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl p-5 w-full max-w-[310px] shadow-2xl animate-in zoom-in-95 duration-150 space-y-3.5">
              <div className="text-center">
                <h3 className="text-xs font-bold text-neutral-800">Penilaian Layanan Terapis</h3>
                <p className="text-[10px] text-neutral-500 mt-1">
                  Bagaimana pengalaman pijat Anda dengan mitra terapis?
                </p>
              </div>

              {/* Bintang Penilaian 1 - 5 */}
              <div className="flex justify-center items-center gap-2 py-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingStars(star)}
                    className="p-1 hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 ${star <= ratingStars ? "text-amber-400 fill-amber-400" : "text-neutral-200 fill-neutral-100"
                        }`}
                    />
                  </button>
                ))}
              </div>

              {/* Deskripsi Rating */}
              <p className="text-center text-[10.5px] font-bold text-neutral-700 -mt-1">
                {ratingStars === 5
                  ? "Sangat Puas & Memuaskan ⭐⭐⭐⭐⭐"
                  : ratingStars === 4
                    ? "Puas & Pelayanan Baik ⭐⭐⭐⭐"
                    : ratingStars === 3
                      ? "Cukup Baik ⭐⭐⭐"
                      : ratingStars === 2
                        ? "Kurang Memuaskan ⭐⭐"
                        : "Sangat Kecewa ⭐"}
              </p>

              {/* Form Input Ulasan */}
              <form onSubmit={handleSubmitRating} className="space-y-3">
                <textarea
                  rows={3}
                  value={ratingFeedback}
                  onChange={(e) => setRatingFeedback(e.target.value)}
                  placeholder="Ceritakan pengalaman Anda (pijatan pas, terapis ramah, tepat waktu)..."
                  className="w-full text-xs p-2.5 rounded-xl border border-neutral-200 focus:outline-none focus:border-[#086358] resize-none"
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRatingModal(false)}
                    className="flex-1 py-2 border border-neutral-200 text-neutral-600 text-xs font-semibold rounded-xl hover:bg-neutral-50 active:scale-95 transition-all"
                  >
                    Nanti
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#086358] text-white text-xs font-bold rounded-xl hover:bg-[#064e45] active:scale-95 transition-all shadow-xs"
                  >
                    Kirim Ulasan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── CANCEL CONFIRM DIALOG ── */}
        {showCancelConfirm && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl p-5 w-full shadow-2xl animate-in zoom-in-95 duration-150">
              <h3 className="text-sm font-bold text-neutral-800 text-center">Batalkan Pesanan?</h3>
              <p className="text-[11px] text-neutral-500 text-center mt-1.5 leading-relaxed">
                Apakah Anda yakin ingin membatalkan pesanan ini?
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="flex-1 py-2.5 border border-neutral-200 text-neutral-600 text-xs font-semibold rounded-xl hover:bg-neutral-50 active:scale-95 transition-all"
                >
                  Tidak
                </button>
                <button
                  onClick={() => {
                    cancelOrder(order.id);
                    setShowCancelConfirm(false);
                    setIsCancelSuccess(true);
                  }}
                  className="flex-1 py-2.5 bg-red-500 text-white text-xs font-semibold rounded-xl hover:bg-red-600 active:scale-95 transition-all"
                >
                  Ya, Batalkan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* iOS Home Indicator */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
      </main>
    </div>
  );
}

export default function DetailRiwayatPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0">
          <div className="w-full max-w-[400px] h-[844px] bg-white flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#086358]" />
          </div>
        </div>
      }
    >
      <DetailRiwayatContent />
    </Suspense>
  );
}

