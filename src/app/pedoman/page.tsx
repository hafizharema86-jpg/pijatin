"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Search } from "lucide-react";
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

const GUIDELINES_DATA: GuidelineSection[] = [
  {
    id: "pembuatan-akun",
    category: "Pembuatan Akun",
    items: [
      {
        id: "pa-1",
        type: "bullet",
        text: "Customer diwajibkan membuat akun terlebih dahulu dan mengikuti seluruh persyaratan yang telah ditentukan.",
      },
      {
        id: "pa-2",
        type: "bullet",
        text: "Setelah registrasi, akun akan divalidasi dan direview oleh admin.",
      },
    ],
  },
  {
    id: "metode-pembayaran",
    category: "Metode Pembayaran",
    items: [
      {
        id: "mp-1",
        type: "titled-bullet",
        title: "Cash:",
        text: "Pembayaran dilakukan secara langsung kepada terapis yang bertugas.",
      },
      {
        id: "mp-2",
        type: "titled-bullet",
        title: "Transfer:",
        text: "Gunakan nomor rekening resmi yang tersedia pada aplikasi/platform.",
      },
    ],
  },
  {
    id: "pembatalan-refund",
    category: "Pembatalan & Refund",
    items: [
      {
        id: "pr-1",
        type: "bullet",
        text: "Customer dapat melakukan reschedule (mengganti jadwal) kapan saja, selama status pada card riwayat masih menunggu terapis. (Berlaku untuk semua metode pembayaran).",
      },
      {
        id: "pr-2",
        type: "titled-bullet",
        title: "Cash:",
        text: "Jika status card riwayat sudah \"Dijadwalkan\" dan customer mengajukan pembatalan, maka akan diberikan peringatan oleh admin. Maksimal 3 kali peringatan, akun berpotensi dipending/banned.",
      },
      {
        id: "pr-3",
        type: "titled-bullet",
        title: "Transfer:",
        text: "Jika mengajukan pembatalan, maka biaya akan dipotong 80% per layanan oleh admin. Customer wajib mencantumkan nomor rekening saat mengajukan refund.",
      },
    ],
  },
  {
    id: "ulasan-pelanggan",
    category: "Ulasan Pelanggan",
    items: [
      {
        id: "up-1",
        type: "bullet",
        text: "Setelah layanan selesai (card riwayat berstatus \"Selesai\"), customer dimohon untuk memberikan ulasan sesuai format yang sudah disediakan.",
      },
    ],
  },
  {
    id: "waktu-tunggu",
    category: "Waktu Tunggu",
    items: [
      {
        id: "wt-1",
        type: "bullet",
        text: "Card riwayat dengan status \"Menunggu\" memiliki estimasi maksimal 1 x 24 jam sebelum terapis terkonfirmasi atau jadwal disesuaikan.",
      },
    ],
  },
];

export default function PedomanPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // Filter sections and items based on search query
  const filteredGuidelines = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return GUIDELINES_DATA;

    return GUIDELINES_DATA.map((section) => {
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
          <div className="pt-2 pb-3.5 px-4 flex items-center">
            <button
              onClick={() => router.back()}
              className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>
            <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
              Pedoman
            </h1>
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
              placeholder="search"
              className="w-full bg-[#EAEAEA] text-neutral-800 placeholder:text-neutral-500 rounded-full py-2 pl-4 pr-10 text-xs focus:outline-none focus:ring-1 focus:ring-[#086358] transition-all"
            />
            <Search className="w-4 h-4 text-neutral-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Guideline Sections */}
          <div className="flex flex-col gap-4 pb-8">
            {filteredGuidelines.length > 0 ? (
              filteredGuidelines.map((section) => (
                <div key={section.id} className="flex flex-col gap-2">
                  {/* Category Title with Divider Line */}
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-neutral-800 tracking-tight shrink-0">
                      {section.category}
                    </span>
                    <div className="flex-1 h-[1px] bg-neutral-300" />
                  </div>

                  {/* Bubble Cards List */}
                  <div className="flex flex-col gap-2">
                    {section.items.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#EDFBF8] text-neutral-800 rounded-2xl px-4 py-2.5 text-[11px] leading-relaxed shadow-sm"
                      >
                        {item.type === "bullet" ? (
                          <div className="flex items-start gap-2">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-neutral-800 mt-1.5 shrink-0" />
                            <p className="flex-1 text-neutral-800 font-medium">
                              {item.text}
                            </p>
                          </div>
                        ) : (
                          /* Titled bullet (contoh Cash:, Transfer:) */
                          <div className="flex items-start gap-2">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-neutral-800 mt-1.5 shrink-0" />
                            <div className="flex-1 text-neutral-800 font-normal">
                              {item.title && (
                                <span className="font-bold mr-1 text-neutral-900">
                                  {item.title}
                                </span>
                              )}
                              <span>{item.text}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-neutral-400 text-xs">
                Tidak ada pedoman yang cocok dengan &quot;{searchQuery}&quot;
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
