"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  MapPin,
  FileText,
  Download,
  AlertTriangle,
  X,
  Check
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart, OrderItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { mapOrderToTherapistCards } from "@/lib/therapistOrderStore";

function DetailPesananSelesaiContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { allOrders, orders } = useCart();
  const { user } = useAuth();

  const orderId = (params?.id as string) || "";
  const therapistName = user?.name || "Antares Bima Kusuma";

  const [apiOrder, setApiOrder] = useState<OrderItem | null>(null);
  const sourceOrders = allOrders && allOrders.length > 0 ? allOrders : orders;
  const matchedOrder = useMemo(() => {
    return sourceOrders.find((o) => o.id === orderId) || apiOrder;
  }, [sourceOrders, orderId, apiOrder]);

  useEffect(() => {
    if (matchedOrder || !orderId) return;
    let isMounted = true;
    fetch("/api/orders")
      .then((res) => res.json())
      .then((json) => {
        if (isMounted && json.success && Array.isArray(json.data)) {
          const found = json.data.find((o: any) => o.id === orderId);
          if (found) setApiOrder(found);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [matchedOrder, orderId]);

  // State tampilan: apakah sedang membuka Modal / View Nota
  const [showNotaModal, setShowNotaModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // State Modal Laporan
  const [showLaporanModal, setShowLaporanModal] = useState(false);
  const [laporanText, setLaporanText] = useState("");
  const [laporanSuccess, setLaporanSuccess] = useState(false);

  // Data pesanan riil dari context/API, dengan fallback jika demo
  const orderData = useMemo(() => {
    if (matchedOrder) {
      const cards = mapOrderToTherapistCards(matchedOrder);
      const c = cards[0];
      if (c) {
        return {
          id: matchedOrder.id,
          customerName: c.customerName,
          gender: c.gender,
          serviceTitle: c.serviceTitle,
          serviceDuration: c.serviceDuration,
          servicePrice: c.servicePrice,
          servicePriceNum: matchedOrder.price,
          addonsTitle: c.addons.map((a) => a.name).join(", ") || "-",
          addonsDuration: c.addons.map((a) => a.duration).join(", ") || "-",
          addonsPrice: c.addons.map((a) => a.price).join(", ") || "Rp0",
          addonsPriceNum: 0,
          reschedulePercent: "0%",
          rescheduleFee: "Rp0",
          rescheduleFeeNum: 0,
          executionDate: c.executionDate,
          executionTime: c.executionTime,
          totalDuration: c.totalDuration,
          totalPrice: c.totalPrice,
          waktuPesanan: c.waktuPesanan,
          waktuPelaksanaan: c.waktuPelaksanaan,
          metodePembayaran: c.metodePembayaran,
          namaBank: c.namaBank,
          statusPembayaran: matchedOrder.paymentStatus || "Lunas",
          alamatLengkap: c.alamat,
        };
      }
    }
    return {
      id: orderId || "KT10996",
      customerName: "Klien Pijat.In",
      gender: "male" as const,
      serviceTitle: "Thai Massage",
      serviceDuration: "120 menit",
      servicePrice: "Rp250.000",
      servicePriceNum: 250000,
      addonsTitle: "Totok Wajah",
      addonsDuration: "10 menit",
      addonsPrice: "Rp10.000",
      addonsPriceNum: 10000,
      reschedulePercent: "70%",
      rescheduleFee: "Rp182.000",
      rescheduleFeeNum: 182000,
      executionDate: "Hari Ini",
      executionTime: "15.00 WIB - 17.20 WIB",
      totalDuration: "140 Menit",
      totalPrice: "Rp442.000",
      waktuPesanan: "Hari Ini",
      waktuPelaksanaan: "Hari Ini",
      metodePembayaran: "Transfer",
      namaBank: "BCA",
      statusPembayaran: "Lunas",
      alamatLengkap: "Alamat Klien Terdaftar",
    };
  }, [matchedOrder, orderId]);

  const handleDownloadNota = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2500);
    }, 1000);
  };

  const handleSubmitLaporan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!laporanText.trim()) return;
    setLaporanSuccess(true);
    setTimeout(() => {
      setShowLaporanModal(false);
      setLaporanSuccess(false);
      setLaporanText("");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* HEADER HIJAU TEAL KHAS TERAPIS DENGAN STATUS BAR                          */}
        {/* ========================================================================= */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Title: < Detail Pemesanan Selesai (Reschedule) */}
          <div className="pt-1.5 pb-3 px-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => router.push("/terapis/riwayat")}
              className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
            <h1 className="text-xs font-semibold tracking-wide text-white truncate">
              Detail Pemesanan Selesai (Reschedule)
            </h1>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SCROLLABLE MAIN CONTENT                                                   */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-4 pt-3 pb-8 space-y-3.5 scrollbar-none">
          
          {/* CARD DETAIL PESANAN UTAMA */}
          <div className="bg-[#f6f7f8] rounded-[24px] px-4 py-4 space-y-2.5 shadow-none border border-neutral-100">
            {/* Header: Nama Customer, ID Pesanan & Status Selesai */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[12px] font-bold text-neutral-900 leading-tight">
                  {orderData.customerName}
                </h2>
                <p className="text-[9.5px] font-semibold text-neutral-700 mt-0.5 tracking-tight">
                  ID Pesanan #{orderData.id}
                </p>
              </div>
              <span className="text-[8.5px] font-semibold tracking-tight text-[#7ea9cb]">
                Selesai
              </span>
            </div>

            {/* Badge Gender: Male (Biru Muda Persegi Sesuai Mockup) */}
            <div className="pt-0.5">
              <div className="w-6 h-6 rounded-[7px] bg-[#e8f3fa] border border-[#b2d6ef] flex items-center justify-center text-[#2b7bb9]">
                <svg className="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2.5">
                  <circle cx="10" cy="14" r="5" />
                  <line x1="13.5" y1="10.5" x2="19" y2="5" />
                  <polyline points="14 5 19 5 19 10" />
                </svg>
              </div>
            </div>

            {/* Item Layanan Utama: Thai Massage (120 menit) Rp250.000 */}
            <div className="flex items-baseline justify-between text-[11px] pt-1">
              <div className="text-neutral-800">
                <span className="font-bold">{orderData.serviceTitle}</span>{" "}
                <span className="text-neutral-700 font-normal">({orderData.serviceDuration})</span>
              </div>
              <span className="font-bold text-neutral-800 text-[11px]">
                {orderData.servicePrice}
              </span>
            </div>

            {/* Layanan Tambahan: Totok Wajah (10 menit) Rp10.000 */}
            <div className="space-y-1">
              <p className="text-[9px] text-neutral-500 font-normal">
                Layanan Tambahan + Durasi
              </p>
              <div className="flex items-center justify-between text-[10px] text-neutral-800">
                <div>
                  <span className="font-bold">{orderData.addonsTitle}</span>{" "}
                  <span className="font-normal text-neutral-700">({orderData.addonsDuration})</span>
                </div>
                <span className="font-bold text-neutral-800 text-[10.5px]">
                  {orderData.addonsPrice}
                </span>
              </div>
            </div>

            {/* Tambahan Harga Reschedule (70%) Rp182.000 */}
            <div className="flex items-center justify-between text-[10.5px] text-neutral-800 pt-0.5">
              <span className="font-bold">
                Tambahan Harga Reschedule
              </span>
              <span className="font-bold text-neutral-800 text-[10.5px]">
                ({orderData.reschedulePercent}) {orderData.rescheduleFee}
              </span>
            </div>

            {/* Tanggal Pelaksanaan */}
            <div className="pt-0.5">
              <p className="text-[9px] text-neutral-500 font-normal">
                Tanggal Pelaksanaan
              </p>
              <p className="text-[9.5px] font-bold text-neutral-800 mt-0.5 tracking-tight">
                {orderData.executionDate} | {orderData.executionTime} | {orderData.totalDuration}
              </p>
            </div>

            {/* Baris Total Harga & Icon Nota */}
            <div className="pt-1 flex items-end justify-between border-t border-neutral-200/50">
              {/* Tombol Nota Hijau Persegi di Kiri / Kanan */}
              <button
                type="button"
                onClick={() => setShowNotaModal(true)}
                className="w-7 h-7 rounded-lg bg-[#086358] hover:bg-[#064e45] text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer shadow-2xs"
                title="Buka Nota Pemesanan"
              >
                <FileText className="w-4 h-4 stroke-[2]" />
              </button>

              <div className="text-right">
                <p className="text-[8.5px] text-neutral-500 font-normal">Total</p>
                <p className="text-[13px] font-black text-neutral-900 leading-tight tracking-tight">
                  {orderData.totalPrice}
                </p>
              </div>
            </div>
          </div>

          {/* CARD INFO PESANAN */}
          <div className="bg-[#f6f7f8] rounded-[24px] px-4 py-3.5 space-y-2 border border-neutral-100">
            <h3 className="text-xs font-bold text-neutral-900 leading-tight">
              Info Pesanan
            </h3>

            <div className="flex items-center justify-between text-[10px]">
              <span className="text-neutral-600">Waktu pesanan</span>
              <span className="font-bold text-neutral-900">{orderData.waktuPesanan}</span>
            </div>

            <div className="flex items-center justify-between text-[10px]">
              <span className="text-neutral-600">Waktu Pelaksanaan</span>
              <span className="font-bold text-neutral-900">{orderData.waktuPelaksanaan}</span>
            </div>

            <div className="pt-1 border-t border-neutral-200/60 space-y-0.5">
              <p className="text-[9px] text-neutral-500">Metode Pembayaran</p>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-600">Nama Bank</span>
                <span className="font-bold text-neutral-900">{orderData.namaBank}</span>
              </div>
            </div>
          </div>

          {/* CARD LOKASI */}
          <div className="bg-[#f6f7f8] rounded-[24px] px-4 py-3.5 space-y-2.5 border border-neutral-100">
            <h3 className="text-xs font-bold text-neutral-900 leading-tight">
              Lokasi
            </h3>

            <div>
              <button
                type="button"
                onClick={() => {
                  const encoded = encodeURIComponent(orderData.alamatLengkap);
                  window.open(`https://www.google.com/maps/search/?api=1&query=${encoded}`, "_blank");
                }}
                className="h-7 px-3.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white rounded-full text-[10px] font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <MapPin className="w-3.5 h-3.5 fill-white stroke-[#086358]" />
                <span>Lokasi Pijatin</span>
              </button>
            </div>

            <div>
              <p className="text-[9px] text-neutral-500 font-normal">Alamat</p>
              <p className="text-[10px] text-neutral-800 font-medium leading-relaxed mt-0.5">
                {orderData.alamatLengkap}
              </p>
            </div>
          </div>

          {/* TOMBOL MERAH: LAPORAN */}
          <div className="pt-2 pb-2">
            <button
              type="button"
              onClick={() => setShowLaporanModal(true)}
              className="w-full h-11 rounded-2xl bg-[#f23b3b] hover:bg-[#d92c2c] active:scale-[0.99] text-white text-xs font-bold flex items-center justify-center transition-all cursor-pointer shadow-xs"
            >
              Laporan
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* MODAL / VIEW: NOTA TF RESCHEDULE                                         */}
        {/* ========================================================================= */}
        {showNotaModal && (
          <div className="absolute inset-0 z-50 bg-[#086358] text-white flex flex-col animate-in fade-in duration-200">
            <IPhoneStatusBar theme="light" time="9:41" />

            {/* Top Bar Nota */}
            <div className="px-4 pt-1.5 pb-2.5 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => setShowNotaModal(false)}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all cursor-pointer"
                aria-label="Kembali ke Detail Pesanan"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              </button>
              <h2 className="text-xs font-bold text-white tracking-wide">
                Detail Nota
              </h2>
              <div className="w-5" />
            </div>

            {/* Sheet Nota Putih Bersih */}
            <div className="flex-1 overflow-y-auto px-4 pb-4">
              <div className="bg-white rounded-2xl p-4 text-neutral-800 shadow-xl space-y-3.5 text-xs">
                
                {/* Header Nota: Logo Infinity & Selesai Badge */}
                <div className="flex items-start justify-between border-b border-neutral-100 pb-2.5">
                  <div>
                    <div className="flex items-center gap-1.5 text-[#086358]">
                      <svg className="w-7 h-3.5" viewBox="0 0 60 30" fill="none">
                        <path
                          d="M16 6 C9 6 4 10.5 4 15 C4 19.5 9 24 16 24 C23 24 27 19.5 30 15 C33 10.5 37 6 44 6 C51 6 56 10.5 56 15 C56 19.5 51 24 44 24 C37 24 33 19.5 30 15 C27 10.5 23 6 16 6 Z"
                          stroke="#086358"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <p className="text-[10px] font-black text-neutral-900 mt-1">
                      ID Pesanan #{orderData.id}
                    </p>
                  </div>
                  <span className="text-[9px] font-bold text-sky-400">
                    Selesai
                  </span>
                </div>

                {/* Ucapan Terima Kasih */}
                <p className="text-[9.5px] text-neutral-500 leading-relaxed">
                  Terima kasih telah menggunakan layanan kami. Semoga kami dapat melayani Anda kembali di lain hari.
                </p>

                {/* Jadwal */}
                <div className="pt-1 space-y-1 border-t border-neutral-100">
                  <h4 className="text-[11px] font-bold text-neutral-900">Jadwal</h4>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-500">Tanggal</span>
                    <span className="font-semibold text-neutral-800">{orderData.executionDate}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-500">Waktu</span>
                    <span className="font-semibold text-neutral-800">{orderData.executionTime} ({orderData.totalDuration})</span>
                  </div>
                </div>

                {/* Alamat Utama */}
                <div className="pt-1 space-y-0.5 border-t border-neutral-100">
                  <h4 className="text-[11px] font-bold text-neutral-900">Alamat Utama</h4>
                  <p className="text-[9.5px] text-neutral-600 leading-relaxed">
                    {orderData.alamatLengkap}
                  </p>
                </div>

                {/* Layanan */}
                <div className="pt-1 space-y-1 border-t border-neutral-100">
                  <h4 className="text-[11px] font-bold text-neutral-900">Layanan</h4>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-700">{orderData.serviceTitle}</span>
                    <span className="text-neutral-500">{orderData.serviceDuration}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-700">{orderData.addonsTitle}</span>
                    <span className="text-neutral-500">{orderData.addonsDuration}</span>
                  </div>
                </div>

                {/* Pemesan & Terapis */}
                <div className="pt-1 space-y-1 border-t border-neutral-100">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-700">{orderData.customerName} (L)</span>
                    <span className="text-neutral-400">Customer</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-700">{therapistName} (L)</span>
                    <span className="text-neutral-400">Terapis</span>
                  </div>
                </div>

                {/* Detail Harga */}
                <div className="pt-1 space-y-1 border-t border-neutral-100">
                  <h4 className="text-[11px] font-bold text-neutral-900">Detail Harga</h4>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-700">{orderData.serviceTitle}</span>
                    <span className="font-medium text-neutral-800">1x {orderData.servicePrice}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-700">Layanan Tambahan</span>
                    <span className="font-medium text-neutral-800">1x {orderData.addonsPrice}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-700">Tambahan Biaya Reschedule</span>
                    <span className="font-medium text-neutral-800">({orderData.reschedulePercent}) {orderData.rescheduleFee}</span>
                  </div>
                </div>

                {/* Total Harga */}
                <div className="pt-2 border-t border-neutral-200 flex justify-between items-center text-xs">
                  <span className="font-bold text-neutral-900">Total Harga</span>
                  <span className="font-black text-neutral-900 text-sm">{orderData.totalPrice}</span>
                </div>

                {/* Pembayaran */}
                <div className="pt-1 space-y-1 border-t border-neutral-100">
                  <h4 className="text-[11px] font-bold text-neutral-900">Pembayaran</h4>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-500">Nama Pengirim</span>
                    <span className="font-semibold text-neutral-800">{orderData.customerName}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-500">Metode Pembayaran</span>
                    <span className="font-semibold text-neutral-800">{orderData.metodePembayaran}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-500">Nama Bank</span>
                    <span className="font-semibold text-neutral-800">{orderData.namaBank}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-neutral-500">Status Pembayaran</span>
                    <span className="font-bold text-emerald-600">{orderData.statusPembayaran}</span>
                  </div>
                </div>

              </div>

              {/* Tombol Download Nota */}
              <div className="pt-3 pb-2">
                <button
                  type="button"
                  onClick={handleDownloadNota}
                  disabled={isDownloading}
                  className="w-full h-10 rounded-full bg-white text-[#086358] hover:bg-neutral-100 active:scale-[0.99] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  {downloadSuccess ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700">Nota Berhasil Diunduh!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 stroke-[2.5]" />
                      <span>{isDownloading ? "Mengunduh..." : "Download"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL LAPORAN KENDALA                                                     */}
        {/* ========================================================================= */}
        {showLaporanModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[300px] bg-white rounded-2xl p-5 space-y-3.5 shadow-2xl">
              <div className="flex items-center justify-between pb-1 border-b border-neutral-100">
                <h3 className="text-xs font-bold text-neutral-900">
                  Laporan Kendala Layanan
                </h3>
                <button
                  type="button"
                  onClick={() => setShowLaporanModal(false)}
                  className="p-1 text-neutral-400 hover:text-neutral-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {laporanSuccess ? (
                <div className="py-4 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <p className="text-xs font-bold text-neutral-900">Laporan Terkirim!</p>
                  <p className="text-[10px] text-neutral-500">
                    Tim operasional Pijat.In akan segera menindaklanjuti laporan Anda.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitLaporan} className="space-y-3">
                  <p className="text-[10px] text-neutral-500 leading-relaxed">
                    Tuliskan kendala yang Anda alami saat melayani pesanan #{orderData.id}:
                  </p>
                  <textarea
                    rows={3}
                    value={laporanText}
                    onChange={(e) => setLaporanText(e.target.value)}
                    placeholder="Contoh: Klien meminta perubahan waktu mendadak..."
                    className="w-full text-xs p-2.5 rounded-xl border border-neutral-200 focus:outline-none focus:border-[#086358] resize-none"
                    required
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowLaporanModal(false)}
                      className="flex-1 py-2 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-600"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-full bg-[#f23b3b] hover:bg-[#d92c2c] text-white text-xs font-bold"
                    >
                      Kirim
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default function DetailPesananSelesaiPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white text-xs">Memuat...</div>}>
      <DetailPesananSelesaiContent />
    </Suspense>
  );
}
