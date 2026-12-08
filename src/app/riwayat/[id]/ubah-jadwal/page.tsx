"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, Calendar, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart, OrderItem } from "@/context/CartContext";
import RescheduleSuccessIllustration from "@/components/RescheduleSuccessIllustration";

/** Format number to Rp */
function formatRp(n: number) {
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}

function RescheduleContent() {
  const router = useRouter();
  const params = useParams();
  const { orders, updateOrderSchedule } = useCart();

  const orderId = params?.id as string;

  const order: OrderItem | undefined = useMemo(
    () => orders.find((o) => o.id === orderId),
    [orders, orderId]
  );

  const [selectedDate, setSelectedDate] = useState(order?.date || "");
  const [selectedTime, setSelectedTime] = useState(order?.time || "00:00");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Cek apakah sudah mendapatkan terapis
  // Terapis dianggap ada jika order.therapist terisi dan bukan nilai default seperti "Belum Ditentukan"
  const hasTherapist = useMemo(() => {
    if (!order) return false;
    const name = (order.therapist || "").trim().toLowerCase();
    if (!name || name === "belum ditentukan" || name === "menunggu terapis" || name === "-") {
      return false;
    }
    // Jika nama terapis terisi (misal: "Terapis Mita", "Amy Lee", "Terapis Budi", dll.) maka dianggap sudah ada terapis
    return true;
  }, [order]);

  // Hitung total harga normal layanan (TIDAK termasuk layanan tambahan)
  const totalBasePrice = useMemo(() => {
    if (!order || !order.items || order.items.length === 0) {
      return order?.price || 0;
    }
    return order.items.reduce((sum, item) => {
      const base = item.basePrice ?? (item.price - (item.addonsPrice ?? 0));
      return sum + base * item.qty;
    }, 0);
  }, [order]);

  // Penambahan 70% dari harga normal layanan
  const rescheduleFee = hasTherapist ? Math.round(totalBasePrice * 0.7) : 0;

  const handleConfirmSimpan = () => {
    if (!order) return;
    setShowConfirmModal(false);

    if (hasTherapist) {
      // Jika sudah ada terapis, arahkan ke halaman Pembayaran Reschedule (denda 70%)
      const queryDate = encodeURIComponent(selectedDate || order.date);
      const queryTime = encodeURIComponent(selectedTime || order.time || "09:00");
      router.push(`/riwayat/${orderId}/pembayaran-reschedule?date=${queryDate}&time=${queryTime}`);
    } else {
      // Jika belum ada terapis, langsung update tanpa biaya dan tampilkan halaman sukses
      updateOrderSchedule(orderId, selectedDate || order.date, selectedTime || order.time || "09:00");
      setIsSuccess(true);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Top Dark Teal Header Bar */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Bar */}
          <div className="pt-2 pb-3.5 px-4 flex items-center">
            <button
              onClick={() => router.push(`/riwayat/${orderId}`)}
              className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>
            <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
              Ubah jadwal
            </h1>
          </div>
        </div>

        {/* Content Area */}
        {!isSuccess ? (
          <div className="flex-1 overflow-y-auto px-5 py-6">
            
            {/* Status Terapis Indicator Banner */}
            <div
              className={`mb-6 p-3 rounded-xl border flex items-start gap-2.5 ${
                hasTherapist
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-emerald-50 border-emerald-200 text-emerald-900"
              }`}
            >
              {hasTherapist ? (
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <div className="text-[11px] leading-relaxed">
                <p className="font-bold">
                  {hasTherapist
                    ? `Terapis Telah Ditugaskan (${order?.therapist})`
                    : "Belum Mendapatkan Terapis"}
                </p>
                <p className="text-[10px] mt-0.5 opacity-90">
                  {hasTherapist
                    ? "Karena terapis sudah dialokasikan, dikenakan biaya reschedule 70% dari harga normal layanan."
                    : "Reschedule bebas biaya (gratis) karena belum ada alokasi jadwal terapis."}
                </p>
              </div>
            </div>

            {/* Syarat & Ketentuan */}
            <div className="mb-6">
              <h2 className="text-xs font-bold text-neutral-900 mb-3">
                Syarat & Ketentuan
              </h2>
              <ol className="list-decimal list-outside pl-4 space-y-2 text-[11px] text-neutral-700 leading-relaxed font-normal">
                <li>
                  Batas perubahan jadwal maksimal 2 Jam sebelum keberangkatan Terapis.
                </li>
                {hasTherapist ? (
                  <li>
                    Biaya perubahan jadwal dikenakan tambahan sebesar <span className="font-bold text-amber-800">70% dari harga normal layanan</span> (tidak termasuk layanan tambahan).
                  </li>
                ) : (
                  <li>
                    Perubahan jadwal <span className="font-bold text-emerald-700">tidak dikenakan biaya</span> jika belum mendapatkan terapis.
                  </li>
                )}
                <li>
                  Anda hanya bisa mengubah tanggal dan jam layanan saja.
                </li>
              </ol>
            </div>

            {/* Form Ubah Jadwal Pesanan */}
            <div>
              <h2 className="text-xs font-bold text-neutral-900 mb-4">
                Ubah Jadwal Pesanan
              </h2>

              <div className="flex items-center gap-4">
                {/* Tanggal Input */}
                <div className="flex-1">
                  <label className="block text-[11px] font-medium text-neutral-800 mb-1.5">
                    Tanggal
                  </label>
                  <div className="relative flex items-center">
                    <Calendar className="w-5 h-5 text-emerald-500 shrink-0 mr-2" />
                    <div className="relative flex-1">
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full h-10 px-3 border border-emerald-400 rounded-lg text-xs text-neutral-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#086358] placeholder:text-neutral-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Jam Input */}
                <div className="w-[110px]">
                  <label className="block text-[11px] font-medium text-neutral-800 mb-1.5">
                    Jam
                  </label>
                  <div className="relative flex items-center">
                    <Clock className="w-5 h-5 text-emerald-500 shrink-0 mr-2" />
                    <div className="relative flex-1">
                      <input
                        type="time"
                        value={selectedTime}
                        onChange={(e) => setSelectedTime(e.target.value)}
                        className="w-full h-10 px-2.5 border border-emerald-400 rounded-lg text-xs text-center text-neutral-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#086358]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Rincian Biaya Reschedule */}
              <div className="mt-6 p-3.5 bg-neutral-50 rounded-xl border border-neutral-100">
                <span className="text-[11px] font-bold text-neutral-800 block mb-2">
                  Rincian Biaya Reschedule
                </span>
                
                <div className="space-y-1.5 text-[10px]">
                  <div className="flex justify-between text-neutral-600">
                    <span>Harga Normal Layanan:</span>
                    <span className="font-semibold text-neutral-800">{formatRp(totalBasePrice)}</span>
                  </div>
                  
                  <div className="flex justify-between text-neutral-600">
                    <span>Status Terapis:</span>
                    <span className={hasTherapist ? "text-amber-700 font-semibold" : "text-emerald-700 font-semibold"}>
                      {hasTherapist ? "Sudah Ada (+70%)" : "Belum Ada (Gratis)"}
                    </span>
                  </div>

                  <div className="pt-2 mt-2 border-t border-neutral-200 flex justify-between items-center text-xs">
                    <span className="font-bold text-neutral-800">Biaya Tambahan:</span>
                    <span className={`font-bold ${hasTherapist ? "text-amber-700" : "text-emerald-700"}`}>
                      {hasTherapist ? formatRp(rescheduleFee) : "Rp 0 (Gratis)"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Simpan Button */}
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(true)}
                  className="w-36 py-2.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-semibold rounded-full shadow-sm transition-all text-center cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Full Page Success Confirmation Screen */
          <div className="flex-1 flex flex-col items-center justify-between px-6 pt-10 pb-16 animate-in fade-in duration-200">
            <div className="w-full flex flex-col items-center flex-1 justify-center">
              {/* Illustration */}
              <div className="w-64 h-64 flex items-center justify-center mb-6">
                <RescheduleSuccessIllustration />
              </div>

              {/* Success Text */}
              <p className="text-xs text-neutral-800 text-center leading-relaxed max-w-[280px]">
                Perubahan jadwal layanan berhasil dilakukan. Kami akan segera mengkonfirmasi pengajuan anda dalam waktu maksimal 1 jam.
              </p>
            </div>

            {/* Bottom Kembali Button */}
            <div className="w-full flex justify-center pt-6">
              <button
                type="button"
                onClick={() => router.push(`/riwayat/${orderId}`)}
                className="w-40 py-2.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-semibold rounded-full shadow-sm transition-all text-center cursor-pointer"
              >
                Kembali
              </button>
            </div>
          </div>
        )}

        {/* Modal Konfirmasi Ubah Jadwal */}
        {showConfirmModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl p-5 w-full shadow-2xl animate-in zoom-in-95 duration-150">
              <h3 className="text-sm font-bold text-neutral-800 text-center">
                Konfirmasi Ubah Jadwal
              </h3>
              <p className="text-[11px] text-neutral-600 text-center mt-2 leading-relaxed">
                Apakah Anda yakin ingin mengubah jadwal layanan menjadi:
              </p>
              
              <div className="my-3 p-2.5 bg-neutral-50 rounded-xl border border-neutral-100 text-center">
                <p className="text-xs font-bold text-[#086358]">
                  {selectedDate || order?.date}
                </p>
                <p className="text-[11px] font-semibold text-neutral-700 mt-0.5">
                  Pukul {selectedTime || order?.time || "09:00"} WIB
                </p>
              </div>

              {hasTherapist ? (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-center mb-4">
                  <p className="text-[10px] text-amber-800 leading-tight">
                    Terapis sudah dialokasikan. Anda akan dikenakan biaya reschedule 70%:
                  </p>
                  <p className="text-xs font-bold text-amber-900 mt-1">
                    + {formatRp(rescheduleFee)}
                  </p>
                </div>
              ) : (
                <p className="text-[10px] text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-200 text-center leading-tight mb-4">
                  Terapis belum ditugaskan. Perubahan jadwal ini bebas biaya tambahan (Gratis).
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-2.5 border border-neutral-200 text-neutral-600 text-xs font-semibold rounded-xl hover:bg-neutral-50 active:scale-95 transition-all"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSimpan}
                  className="flex-1 py-2.5 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-semibold rounded-xl active:scale-95 transition-all shadow-sm"
                >
                  Ya, Ubah
                </button>
              </div>
            </div>
          </div>
        )}

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
      </main>
    </div>
  );
}

export default function ReschedulePage() {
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
      <RescheduleContent />
    </Suspense>
  );
}
