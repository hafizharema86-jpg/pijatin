"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, AlertTriangle } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useAuth } from "@/context/AuthContext";
import { markOrderCancelled } from "@/lib/therapistOrderStore";

function PembatalanTerapisContent() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();

  const orderId = (params?.id as string) || "A7X1999";
  const therapistName = user?.name || "Antares Bima Kusuma";

  // State Pilihan Alasan
  const [selectedReason, setSelectedReason] = useState<string>("kepentingan-mendadak");
  const [explanation, setExplanation] = useState<string>("");

  // Daftar alasan sesuai mockup Pembatalan Terapis
  const reasons = [
    {
      id: "kepentingan-mendadak",
      title: "Kepentingan Mendadak",
      desc: "Alasan mendadak ataupun situasi pribadi yang tidak bisa ditunda.",
    },
    {
      id: "sakit",
      title: "Sakit",
      desc: "Kondisi kesehatan yang tidak memungkinkan untuk melanjutkan aktivitas.",
    },
    {
      id: "tidak-ada-confirmed",
      title: "Tidak Ada Confirmed Kepastian",
      desc: "Tidak ada kejelasan atau persetujuan yang berkaitan dengan aktivitas/kebijakan pribadi.",
    },
    {
      id: "tidak-mau-menerima",
      title: "Tidak mau menerima pemesanan",
      desc: "Menolak permintaan karena alasan kenyamanan, keamanan, ataupun kebijakan pribadi.",
    },
    {
      id: "hal-lain",
      title: "Hal lain",
      desc: "Alasan diluar poin yang tersedia atau situasi khusus yang berbeda.",
    },
  ];

  const handleNext = () => {
    // Navigasi ke tahap berikutnya atau konfirmasi pembatalan
    markOrderCancelled(orderId);
    alert("Pengajuan pembatalan ganti terapis berhasil diajukan!");
    router.push("/terapis/dashboard");
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* HEADER HIJAU TEAL (Status Bar iOS)                                        */}
        {/* ========================================================================= */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />
        </div>

        {/* ========================================================================= */}
        {/* TOP BREADCRUMB NAVIGATION: < Pesanan Saya > Pembatalan                     */}
        {/* ========================================================================= */}
        <div className="px-5 pt-3.5 pb-2.5 flex items-center gap-1.5 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => router.push(`/terapis/pesanan-saya/${orderId}`)}
            className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
            aria-label="Kembali"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>
          <div className="flex items-center gap-1 text-[11px] overflow-hidden whitespace-nowrap">
            <button
              onClick={() => router.push(`/terapis/pesanan-saya/${orderId}`)}
              className="font-bold text-neutral-800 hover:text-[#086358] cursor-pointer"
            >
              Pesanan Saya
            </button>
            <span className="text-neutral-400 font-bold">&gt;</span>
            <span className="font-bold text-[#086358]">Pembatalan</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SCROLLABLE MAIN CONTENT                                                   */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-4 pt-1 pb-6 space-y-4 scrollbar-none">
          
          {/* BANNER PERINGATAN KUNING / AMBER SESUAI MOCKUP */}
          <div className="bg-[#fef9e7] border border-[#fef0c7] rounded-2xl p-3 flex items-start gap-2.5 shadow-none">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-900 font-medium leading-relaxed">
              Pastikan terapis benar - benar tidak bisa hadir, dan sudah menemukan terapis pengganti.
            </p>
          </div>

          {/* SECTION: TERAPIS YANG DIPILIH */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-neutral-900 tracking-tight">
              Terapis Yang Dipilih
            </h3>
            <div className="bg-[#0b5f56] rounded-2xl px-4 py-3 flex items-center justify-between text-white shadow-xs">
              <span className="text-xs font-bold tracking-tight">
                {therapistName}
              </span>
              <span className="text-xs font-bold tracking-tight">
                Terapis
              </span>
            </div>
          </div>

          {/* SECTION: PILIH ALASAN MENGGANTI TERAPIS */}
          <div className="space-y-2.5 pt-1">
            <h3 className="text-xs font-bold text-neutral-900 tracking-tight">
              Pilih Alasan Menganti Terapis
            </h3>

            <div className="space-y-3">
              {reasons.map((reason) => {
                const isSelected = selectedReason === reason.id;
                return (
                  <div
                    key={reason.id}
                    onClick={() => setSelectedReason(reason.id)}
                    className="flex items-start gap-2.5 cursor-pointer group select-none"
                  >
                    {/* Radio Button Bulat Teal Sesuai Mockup */}
                    <div className="pt-0.5 shrink-0">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSelected
                            ? "border-[#0b5f56]"
                            : "border-neutral-400 group-hover:border-neutral-500"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-2 h-2 rounded-full bg-[#0b5f56]" />
                        )}
                      </div>
                    </div>

                    {/* Judul & Deskripsi Alasan */}
                    <div className="flex-1">
                      <h4 className="text-[11px] font-bold text-neutral-900 leading-tight">
                        {reason.title}
                      </h4>
                      <p className="text-[9.5px] text-neutral-500 font-normal leading-tight mt-0.5">
                        {reason.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION: PENJELASAN LEBIH LANJUT */}
          <div className="space-y-1.5 pt-1">
            <label
              htmlFor="explanation"
              className="block text-xs font-bold text-neutral-900 tracking-tight"
            >
              Berikan pejelasan lebih lanjut mengapa mengajukan pembatalan ganti terapis
            </label>
            <div className="relative">
              <textarea
                id="explanation"
                rows={4}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Penulis dibatasi hingga 500 kata karakter.."
                maxLength={500}
                className="w-full text-xs text-neutral-800 placeholder:text-neutral-400 p-3.5 border border-neutral-300 rounded-2xl focus:outline-none focus:border-[#0b5f56] focus:ring-1 focus:ring-[#0b5f56] resize-none leading-relaxed transition-all"
              />
            </div>
          </div>

          {/* TOMBOL SELANJUTNYA */}
          <div className="pt-2 pb-2">
            <button
              type="button"
              onClick={handleNext}
              className="w-full h-11 rounded-2xl bg-[#0b5f56] hover:bg-[#084e46] active:scale-[0.99] text-white text-xs font-bold flex items-center justify-center transition-all cursor-pointer shadow-sm"
            >
              Selanjutnya
            </button>
          </div>
        </div>

        {/* iOS Home Indicator Bar */}
        <div className="pb-1.5 pt-1 flex justify-center bg-white shrink-0">
          <div className="w-32 h-1 bg-neutral-300 rounded-full" />
        </div>
      </main>
    </div>
  );
}

export default function PembatalanTerapisPage() {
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
      <PembatalanTerapisContent />
    </Suspense>
  );
}

