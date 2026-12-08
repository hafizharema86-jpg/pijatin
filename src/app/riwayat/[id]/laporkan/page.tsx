"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, Check } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart } from "@/context/CartContext";

function LaporkanPageContent() {
  const router = useRouter();
  const params = useParams();
  const { orders } = useCart();
  const orderId = (params?.id as string) || "AV06798";

  const order = useMemo(() => {
    return orders.find((o) => o.id === orderId);
  }, [orders, orderId]);

  const [linkBukti, setLinkBukti] = useState("");
  const [alasanDetail, setAlasanDetail] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alasanDetail.trim()) {
      alert("Harap tuliskan alasan laporan dengan jelas dan detail.");
      return;
    }

    if (typeof window !== "undefined" && orderId) {
      try {
        const stored = localStorage.getItem("pijatin_order_reports") || "{}";
        const parsed = JSON.parse(stored);
        parsed[orderId] = {
          orderId,
          linkBukti,
          alasanDetail,
          date: new Date().toLocaleDateString("id-ID"),
        };
        localStorage.setItem("pijatin_order_reports", JSON.stringify(parsed));
      } catch (err) {
        console.error(err);
      }
    }

    setShowSuccessModal(true);
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* HEADER HIJAU TEAL DENGAN STATUS BAR (PERSIS MOCKUP LAPORKAN)              */}
        {/* ========================================================================= */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Title Bar: < Laporkan */}
          <div className="pt-1.5 pb-3.5 px-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
            <h1 className="text-sm font-bold tracking-wide text-white">
              Laporkan
            </h1>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* FORM LAPORKAN                                                             */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-6 pt-6 pb-10 flex flex-col">
          
          {/* Label ID Pesanan */}
          <h2 className="text-xs font-bold text-[#086358] tracking-tight">
            Id pesanan : {orderId}
          </h2>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4 flex flex-col flex-1">
            {/* Field 1: Link Foto atau Video Bukti */}
            <div>
              <label className="text-[10px] text-neutral-800 block mb-1.5 leading-snug">
                Tambahkan link berisi foto atau video, sebagai bukti pendukung jika ada.
              </label>
              <input
                type="text"
                value={linkBukti}
                onChange={(e) => setLinkBukti(e.target.value)}
                placeholder="masukkan link disini"
                className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none text-neutral-800 placeholder:text-neutral-300 bg-white"
              />
            </div>

            {/* Field 2: Tulis Alasan Detail */}
            <div className="pt-1">
              <label className="text-[10px] text-neutral-800 block mb-1.5 leading-snug">
                Tulis alasan anda dengan jelas dan detail<span className="text-red-500">*</span>
              </label>
              <textarea
                rows={6}
                value={alasanDetail}
                onChange={(e) => setAlasanDetail(e.target.value)}
                required
                className="w-full p-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none text-neutral-800 bg-white resize-none leading-relaxed"
              />
            </div>

            {/* Tombol Kirim Teal */}
            <div className="pt-4 flex justify-center">
              <button
                type="submit"
                className="w-36 h-10 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center cursor-pointer"
              >
                Kirim
              </button>
            </div>
          </form>

        </div>

        {/* ========================================================================= */}
        {/* MODAL SUKSES KIRIM LAPORAN                                                */}
        {/* ========================================================================= */}
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[290px] bg-white rounded-3xl p-6 text-center space-y-3.5 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <Check className="w-7 h-7 stroke-[3]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900">
                  Laporan Terkirim!
                </h3>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                  Laporan Anda telah diterima oleh tim operasional Pijat.In untuk segera ditindaklanjuti.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => router.push(`/riwayat/${orderId}`)}
                  className="w-full h-10 rounded-xl bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
                >
                  Selesai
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

export default function LaporkanPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white text-xs">Memuat...</div>}>
      <LaporkanPageContent />
    </Suspense>
  );
}
