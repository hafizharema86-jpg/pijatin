"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Calendar, 
  Users
} from "lucide-react";
import EmptyStateIllustration from "@/components/EmptyStateIllustration";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { getTherapistOrderHistory } from "@/lib/therapistOrderStore";
import { markHistoryAsVisited } from "@/lib/therapistBadgeStore";

type FilterTab = "Semua" | "Selesai" | "Dibatalkan";

interface TherapistHistoryCard {
  id: string;
  orderId: string;
  customerName: string;
  peopleCount: number;
  serviceTitle: string;
  date: string;
  time?: string;
  price: string;
  address: string;
  status: "Diambil" | "Selesai" | "Dibatalkan" | "Menunggu";
}

export default function RiwayatTerapisPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { allOrders, orders: cartOrders } = useCart();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("Semua");

  const therapistName = user?.name || "Antares Bima Kusuma";

  // Data pesanan riwayat terapis dari localStorage meta & CartContext
  const [historyOrders, setHistoryOrders] = useState<TherapistHistoryCard[]>([]);

  useEffect(() => {
    // Tandai halaman riwayat sudah dibuka sehingga badge merah di dashboard hilang
    markHistoryAsVisited();

    // Ambil order history dari store
    const storeHistory = getTherapistOrderHistory(therapistName);
    const sourceOrders = allOrders && allOrders.length > 0 ? allOrders : cartOrders;

    // Default mock history agar terapis dapat melihat contoh riwayat layanan jika baru
    const defaultHistory: TherapistHistoryCard[] = [
      {
        id: "th-1",
        orderId: "A7X1999",
        customerName: "Matt Shadow",
        peopleCount: 2,
        serviceTitle: "Full Body Massage (80 Menit)",
        date: "25 Agustus 2025",
        time: "15.00 WIB - 16.20 WIB",
        price: "Rp170.000",
        address: "Jl. Kaliurang KM 9, Sleman, Yogyakarta",
        status: "Selesai",
      },
      {
        id: "th-2",
        orderId: "P313245",
        customerName: "Azen Wahyu",
        peopleCount: 1,
        serviceTitle: "Refleksi Tradisional (60 Menit)",
        date: "24 Agustus 2025",
        time: "13.00 WIB - 14.00 WIB",
        price: "Rp120.000",
        address: "Jl. Gejayan No. 45, Depok, Sleman",
        status: "Selesai",
      },
      {
        id: "th-reschedule-1",
        orderId: "KT10996",
        customerName: "Alamo Hubyan",
        peopleCount: 1,
        serviceTitle: "Thai Massage (120 Menit)",
        date: "23 Agustus 2025",
        time: "15.00 WIB - 17.20 WIB",
        price: "Rp442.000",
        address: "Karangjambe, Gg. Arjuna No.58, Jaranan, Banguntapan, Bantul",
        status: "Selesai",
      },
      {
        id: "th-cancel-1",
        orderId: "CN1001",
        customerName: "Sint Aayu Abdan",
        peopleCount: 1,
        serviceTitle: "Full Body Massage (60 Menit)",
        date: "24 Agustus 2025",
        price: "Rp120.000",
        address: "Yogyakarta",
        status: "Dibatalkan",
      },
      {
        id: "th-cancel-2",
        orderId: "CN1002",
        customerName: "Helin Alpukado",
        peopleCount: 4,
        serviceTitle: "Full Body Massage (90 Menit)",
        date: "23 Agustus 2025",
        price: "Rp480.000",
        address: "Sleman, Yogyakarta",
        status: "Dibatalkan",
      },
      {
        id: "th-3",
        orderId: "KT10997",
        customerName: "Anna Gia Ummi",
        peopleCount: 1,
        serviceTitle: "Refleksi (60 Menit)",
        date: "21 Agustus 2025",
        price: "Rp100.000",
        address: "Bantul, Yogyakarta",
        status: "Selesai",
      },
    ];

    // Petakan data pesanan riil yang cocok dengan storeHistory
    const mappedReal: TherapistHistoryCard[] = storeHistory.map((item) => {
      const matched = sourceOrders.find((o) => o.id === item.id);
      const qtyCount = matched?.items
        ? matched.items.reduce((acc, it) => acc + (it.qty || 1), 0)
        : 1;
      return {
        id: item.id,
        orderId: item.id,
        customerName:
          matched?.customerName ||
          (matched?.customerEmail ? matched.customerEmail.split("@")[0] : undefined) ||
          "Klien Pijat.In",
        peopleCount: qtyCount,
        serviceTitle: matched?.title || "Layanan Pijat",
        date: matched?.date || "Hari Ini",
        time: matched?.time || "09.00 WIB",
        price: matched?.formattedPrice || "Rp100.000",
        address: matched?.address || "Alamat Klien Terdaftar",
        status: (item.meta.status as any) || "Diambil",
      };
    });

    // Murni riil digabung dengan default bila kosong
    if (mappedReal.length > 0) {
      setHistoryOrders([...mappedReal, ...defaultHistory]);
    } else {
      setHistoryOrders(defaultHistory);
    }
  }, [allOrders, cartOrders, therapistName]);

  // Filter daftar pesanan sesuai tab aktif
  const filteredOrders = useMemo(() => {
    return historyOrders.filter((order) => {
      if (activeFilter === "Semua") return true;
      return order.status === activeFilter;
    });
  }, [historyOrders, activeFilter]);

  const filterLabel =
    activeFilter === "Semua"
      ? "semua"
      : activeFilter === "Selesai"
      ? "selesai"
      : "Dibatalkan";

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
        {/* BREADCRUMB: < Riwayat Pemesanan > semua / selesai / Dibatalkan            */}
        {/* ========================================================================= */}
        <div className="px-4 pt-3.5 pb-2 flex items-center gap-1 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => router.push("/terapis/dashboard")}
            className="p-1 -ml-1.5 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
            aria-label="Kembali ke Dashboard Terapis"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
          </button>
          <p className="text-[11px] font-medium text-neutral-800 tracking-tight">
            Riwayat Pemesanan &gt;{" "}
            <span className="text-[#086358] font-semibold">{filterLabel}</span>
          </p>
        </div>

        {/* ========================================================================= */}
        {/* 3 PILL FILTER TABS: Semua | Selesai | Dibatalkan                          */}
        {/* ========================================================================= */}
        <div className="px-4 pt-1 pb-3 shrink-0 bg-white">
          <div className="grid grid-cols-3 gap-2">
            {(["Semua", "Selesai", "Dibatalkan"] as FilterTab[]).map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`py-1.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#086358] text-white"
                      : "bg-[#bdbdbd] text-white hover:bg-[#a8a8a8]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* ORDER LIST CONTENT                                                        */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-4 pt-0.5 pb-8 space-y-2.5 scrollbar-none">
          {filteredOrders.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-24 text-center">
              <div className="mb-4">
                <EmptyStateIllustration />
              </div>
              <p className="text-xs font-bold text-neutral-800 tracking-tight">
                Belum ada riwayat pesanan
              </p>
              <p className="text-[11px] text-neutral-500 mt-1 max-w-[220px]">
                Pesanan yang Anda ambil atau selesaikan akan tercatat otomatis di halaman ini.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const isOngoing = order.status === "Diambil" || order.status === "Menunggu";
              const isCompleted = order.status === "Selesai";

              return (
                <div
                  key={order.id}
                  onClick={() => {
                    if (isOngoing) {
                      router.push(`/terapis/pesanan-saya/${order.orderId}`);
                    } else {
                      router.push(`/terapis/riwayat/${order.orderId}`);
                    }
                  }}
                  className="bg-[#f4f5f6] rounded-[16px] px-3 py-2.5 flex items-center justify-between cursor-pointer hover:bg-neutral-200/60 active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Avatar Icon Bulat Berborder Hijau Teal */}
                    <div className="w-10 h-10 rounded-full border-2 border-[#086358] bg-white flex items-center justify-center text-[#086358] shrink-0">
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4.5 20.5c0-3.8 3.4-6.5 7.5-6.5s7.5 2.7 7.5 6.5" />
                      </svg>
                    </div>

                    {/* Nama Customer & Info Jumlah + Tanggal */}
                    <div className="min-w-0">
                      <h3 className="text-[11.5px] font-bold text-neutral-900 leading-tight truncate">
                        {order.customerName}
                      </h3>
                      <div className="flex items-center gap-2.5 mt-1 text-[8.5px] text-neutral-500">
                        <span className="flex items-center gap-1">
                          <Users className="w-2.5 h-2.5 text-neutral-500 stroke-[2]" />
                          <span>{order.peopleCount}</span>
                        </span>
                        <span className="flex items-center gap-1 truncate">
                          <Calendar className="w-2.5 h-2.5 text-neutral-500 stroke-[2] shrink-0" />
                          <span className="truncate">{order.date}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status Kanan */}
                  <span
                    className={`text-[8.5px] font-medium shrink-0 ml-2 ${
                      isCompleted
                        ? "text-[#5c9ce6]"
                        : isOngoing
                        ? "text-amber-600"
                        : "text-red-500"
                    }`}
                  >
                    {isCompleted
                      ? "Selesai"
                      : isOngoing
                      ? "Berjalan"
                      : "Dibatalkan Customer"}
                  </span>
                </div>
              );
            })
          )}
        </div>

      </main>
    </div>
  );
}
