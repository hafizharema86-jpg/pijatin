"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Search, 
  ShieldCheck, 
  Clock, 
  CreditCard, 
  AlertTriangle, 
  CheckCircle2, 
  UserCheck, 
  Ban,
  Sparkles
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";

interface GuidelineItem {
  id: string;
  type: "bullet" | "titled-bullet";
  title?: string;
  text: string;
}

interface GuidelineSection {
  id: string;
  category: string;
  items: GuidelineItem[];
}

const TERAPIS_GUIDELINES_DATA: GuidelineSection[] = [
  {
    id: "penerimaan-pesanan",
    category: "Penerimaan & Pengambilan Pesanan",
    items: [
      {
        id: "pp-1",
        type: "bullet",
        text: "Terapis wajib memeriksa status pesanan masuk di beranda atau halaman Pesanan Layanan secara berkala.",
      },
      {
        id: "pp-2",
        type: "titled-bullet",
        title: "Prinsip First-Come First-Serve:",
        text: "Pesanan yang masuk dapat diambil oleh terapis mana pun yang aktif dan tersedia. Setelah diambil oleh satu terapis, pesanan otomatis hilang dari daftar terapis lain.",
      },
      {
        id: "pp-3",
        type: "titled-bullet",
        title: "Konfirmasi Tindakan:",
        text: "Pastikan Anda memeriksa alamat dan rincian sebelum mengklik 'Ambil Pesanan'. Pengambilan pesanan mengikat komitmen Anda untuk melayani klien.",
      },
    ],
  },
  {
    id: "standar-layanan",
    category: "Standar Layanan & Ketepatan Waktu",
    items: [
      {
        id: "sl-1",
        type: "titled-bullet",
        title: "Tepat Waktu:",
        text: "Terapis diwajibkan tiba di lokasi pelanggan minimal 10–15 menit sebelum jadwal pelaksanaan layanan dimulai.",
      },
      {
        id: "sl-2",
        type: "titled-bullet",
        title: "Kelengkapan & Higienitas:",
        text: "Wajib mengenakan pakaian rapi/seragam kemitraan, menjaga kebersihan diri, serta membawa perlengkapan pijat (minyak pijat, alas kain, sanitizer) yang higienis.",
      },
      {
        id: "sl-3",
        type: "titled-bullet",
        title: "Pelaksanaan Timer Layanan:",
        text: "Aktifkan timer pada halaman Pesanan Saya saat layanan dimulai dan konfirmasi selesai hanya setelah seluruh durasi terpenuhi.",
      },
    ],
  },
  {
    id: "metode-pembayaran-terapis",
    category: "Pembayaran & Pembagian Hasil",
    items: [
      {
        id: "mp-1",
        type: "titled-bullet",
        title: "Metode Cash (Tunai):",
        text: "Terapis berhak menagih dan menerima pembayaran tunai langsung dari pelanggan di lokasi sejumlah total biaya yang tertera pada aplikasi.",
      },
      {
        id: "mp-2",
        type: "titled-bullet",
        title: "Metode Transfer:",
        text: "Pembayaran transfer diverifikasi oleh sistem pusat. Terapis tidak diperkenankan meminta pembayaran tambahan kepada klien di luar aplikasi.",
      },
      {
        id: "mp-3",
        type: "bullet",
        text: "Penarikan saldo atau komisi terapis ditransfer ke rekening resmi terapis terdaftar sesuai jadwal pencairan mingguan platform.",
      },
    ],
  },
  {
    id: "pembatalan-terapis",
    category: "Ketentuan Pembatalan oleh Terapis",
    items: [
      {
        id: "pb-1",
        type: "titled-bullet",
        title: "Kondisi Darurat:",
        text: "Pembatalan pesanan yang telah diambil hanya diperkenankan dalam keadaan darurat (sakit mendadak, kecelakaan lalu lintas, atau kendala keselamatan fatal).",
      },
      {
        id: "pb-2",
        type: "titled-bullet",
        title: "Sanksi Pinalti:",
        text: "Membatalkan pesanan sepihak tanpa alasan yang sah dapat menyebabkan penurunan rating performa atau penangguhan sementara akun mitra.",
      },
      {
        id: "pb-3",
        type: "bullet",
        text: "Jika terjadi kendala di perjalanan, segera komunikasikan dengan pelanggan melalui fitur Chat Layanan dan informasikan kepada pihak admin.",
      },
    ],
  },
  {
    id: "etika-keamanan",
    category: "Kode Etik, Keamanan & Kenyamanan",
    items: [
      {
        id: "ek-1",
        type: "titled-bullet",
        title: "Layanan murni kesehatan:",
        text: "Pijat.In melarang keras segala bentuk tindakan asusila, pelecehan seksual, maupun permintaan di luar standar layanan terapi profesional.",
      },
      {
        id: "ek-2",
        type: "titled-bullet",
        title: "Privasi Pelanggan:",
        text: "Dilarang membagikan data nomor telepon, foto, atau alamat tempat tinggal pelanggan kepada pihak ketiga mana pun.",
      },
      {
        id: "ek-3",
        type: "bullet",
        text: "Hubungi tim bantuan darurat admin aplikasi apabila Anda mengalami perlakuan tidak pantas atau situasi berisiko selama bertugas.",
      },
    ],
  },
];

export default function PedomanTerapisPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // Filter sections and items based on search query
  const filteredGuidelines = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return TERAPIS_GUIDELINES_DATA;

    return TERAPIS_GUIDELINES_DATA.map((section) => {
      const matchCategory = section.category.toLowerCase().includes(q);
      const filteredItems = section.items.filter((item) => {
        const matchTitle = item.title?.toLowerCase().includes(q) || false;
        const matchText = item.text.toLowerCase().includes(q);
        return matchCategory || matchTitle || matchText;
      });

      return {
        ...section,
        items: matchCategory ? section.items : filteredItems,
      };
    }).filter((section) => section.items.length > 0);
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Top Dark Teal Header Bar */}
        <div className="bg-[#086358] text-white shrink-0">
          {/* iOS Status Bar */}
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Title Bar */}
          <div className="pt-2 pb-3.5 px-4 flex items-center justify-between">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => router.push("/terapis/profil")}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
                aria-label="Kembali ke Profil Terapis"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
              <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
                Pedoman Mitra Terapis
              </h1>
            </div>
            <div className="flex items-center gap-1 bg-teal-800/80 px-2 py-0.5 rounded-full text-[10px] font-bold text-teal-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>SOP Mitra</span>
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-none">
          {/* Search Bar */}
          <div className="relative mb-5">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pedoman mitra..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#f6f7f8] text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1.5 focus:ring-[#086358] transition-all"
            />
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 text-xs font-medium cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {/* Guidelines Content */}
          {filteredGuidelines.length > 0 ? (
            <div className="space-y-6 pb-6">
              {filteredGuidelines.map((section, idx) => (
                <div key={section.id} className="space-y-2.5">
                  {/* Category Title */}
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-[#086358] rounded-full shrink-0" />
                    <h2 className="text-xs font-bold text-neutral-900 tracking-tight">
                      {idx + 1}. {section.category}
                    </h2>
                  </div>

                  {/* Category Items Card */}
                  <div className="bg-[#fcfdfd] border border-neutral-150 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                    {section.items.map((item) => (
                      <div key={item.id} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#086358] mt-1.5 shrink-0" />
                        <div className="text-[11px] leading-relaxed text-neutral-700">
                          {item.type === "titled-bullet" ? (
                            <>
                              <strong className="text-neutral-900 font-semibold mr-1">
                                {item.title}
                              </strong>
                              <span>{item.text}</span>
                            </>
                          ) : (
                            <span>{item.text}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Call to Action Help / Bantuan */}
              <div className="bg-[#EAF7F4] border border-[#086358]/20 rounded-2xl p-4 text-center space-y-2">
                <Sparkles className="w-5 h-5 text-[#086358] mx-auto" />
                <h3 className="text-xs font-bold text-neutral-900">
                  Butuh Bantuan Kendala Lapangan?
                </h3>
                <p className="text-[10px] text-neutral-600 leading-relaxed">
                  Jika mengalami kesulitan saat melayani pesanan atau terjadi masalah dengan klien, segera hubungi Pusat Bantuan Admin Mitra Terapis.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/terapis/chat")}
                  className="inline-block mt-1 px-4 py-1.5 rounded-full bg-[#086358] text-white text-[10px] font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
                >
                  Hubungi Admin Terapis
                </button>
              </div>
            </div>
          ) : (
            /* Empty Search Result */
            <div className="text-center py-16 space-y-2">
              <p className="text-xs font-semibold text-neutral-600">
                Pedoman tidak ditemukan
              </p>
              <p className="text-[11px] text-neutral-400">
                Tidak ada panduan mitra yang cocok dengan kata kunci &quot;{searchQuery}&quot;
              </p>
            </div>
          )}
        </div>

        {/* iOS Home Indicator Bar */}
        <div className="bg-white pb-1 flex justify-center">
          <div className="w-32 h-1 bg-neutral-300 rounded-full" />
        </div>

      </main>
    </div>
  );
}
