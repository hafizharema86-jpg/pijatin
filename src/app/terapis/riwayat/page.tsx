"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  MapPin, 
  User, 
  LayoutGrid, 
  Bell, 
  User as UserIcon,
  ChevronRight
} from "lucide-react";
import EmptyStateIllustration from "@/components/EmptyStateIllustration";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart, OrderItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { getTherapistOrderHistory, TherapistOrderMeta } from "@/lib/therapistOrderStore";
import { markHistoryAsVisited } from "@/lib/therapistBadgeStore";

type FilterTab = "Semua" | "Berjalan" | "Selesai" | "Dibatalkan";

interface TherapistHistoryCard {
  id: string;
  orderId: string;
  customerName: string;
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
        id: "th-reschedule-1",
        orderId: "KT10996",
        customerName: "Alano Hubryan",
        serviceTitle: "Thai Massage (120 Menit)",
        date: "25 Agustus 2025",
        time: "15.00 WIB - 17.20 WIB",
        price: "Rp442.000",
        address: "Karangjambe, Gg. Arjuna No.58, Jaranan, Banguntapan, Bantul",
        status: "Selesai",
      },
      {
        id: "th-1",
        orderId: "A7X1999",
        customerName: "Matt Shadow",
        serviceTitle: "Full Body Massage (80 Menit)",
        date: "25 September 2025",
        time: "15.00 WIB - 16.20 WIB",
        price: "Rp170.000",
        address: "Jl. Kaliurang KM 9, Sleman, Yogyakarta",
        status: "Selesai",
      },
      {
        id: "th-2",
        orderId: "P313245",
        customerName: "Azen Wahyu",
        serviceTitle: "Refleksi Tradisional (60 Menit)",
        date: "20 September 2025",
        time: "13.00 WIB - 14.00 WIB",
        price: "Rp120.000",
        address: "Jl. Gejayan No. 45, Depok, Sleman",
        status: "Selesai",
      },
    ];

    // Petakan data pesanan riil yang cocok dengan storeHistory
    const mappedReal: TherapistHistoryCard[] = storeHistory.map((item) => {
      const matched = sourceOrders.find((o) => o.id === item.id);
      return {
        id: item.id,
        orderId: item.id,
        customerName:
          matched?.customerName ||
          (matched?.customerEmail ? matched.customerEmail.split("@")[0] : undefined) ||
          "Klien Pijat.In",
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
      if (activeFilter === "Berjalan") {
        return order.status === "Diambil" || order.status === "Menunggu";
      }
      return order.status === activeFilter;
    });
  }, [historyOrders, activeFilter]);

  // Hitung jumlah order aktif yang sedang berjalan
  const activeOrdersCount = historyOrders.filter(
    (o) => o.status === "Diambil" || o.status === "Menunggu"
  ).length;

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* HEADER HIJAU TEAL KHAS MITRA TERAPIS                                      */}
        {/* ========================================================================= */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Title Bar */}
          <div className="pt-2 pb-3.5 px-4 flex items-center justify-between">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => router.push("/terapis/dashboard")}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
                aria-label="Kembali ke Dashboard Terapis"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
              <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
                Riwayat Pesanan Terapis
              </h1>
            </div>
            
            {activeOrdersCount > 0 && (
              <span className="text-[10px] font-bold bg-amber-400 text-neutral-900 px-2 py-0.5 rounded-full">
                {activeOrdersCount} Aktif
              </span>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* FILTER TABS                                                               */}
        {/* ========================================================================= */}
        <div className="bg-white border-b border-neutral-100 px-4 py-2.5 shrink-0 shadow-2xs">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
            {(["Semua", "Berjalan", "Selesai", "Dibatalkan"] as FilterTab[]).map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`px-3.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
                    isActive
                      ? "bg-[#086358] text-white border-[#086358] shadow-xs"
                      : "bg-[#f6f7f8] text-neutral-600 border-transparent hover:bg-teal-50/50"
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
        <div className="flex-1 overflow-y-auto px-4 py-4 pb-20 space-y-3.5 scrollbar-none">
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
              const isCancelled = order.status === "Dibatalkan";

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
                  className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-xs hover:border-[#086358] active:scale-[0.99] transition-all cursor-pointer relative overflow-hidden"
                >
                  {/* Status Indicator Bar di pinggir kiri */}
                  <div 
                    className={`absolute left-0 top-0 bottom-0 w-1 ${
                      isCompleted 
                        ? "bg-emerald-500" 
                        : isOngoing 
                        ? "bg-amber-400" 
                        : "bg-red-500"
                    }`} 
                  />

                  {/* Header Row: Nama Pelanggan & Status Badge */}
                  <div className="flex items-start justify-between gap-2 pl-1">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#086358]" />
                        <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                          {order.customerName}
                        </h3>
                      </div>
                      <p className="text-[10px] text-neutral-400 font-medium mt-0.5">
                        ID: #{order.orderId}
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                        isCompleted
                          ? "bg-emerald-100 text-emerald-700"
                          : isOngoing
                          ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {isOngoing ? "Sedang Berjalan" : order.status}
                    </span>
                  </div>

                  {/* Layanan & Harga */}
                  <div className="mt-2.5 pt-2 border-t border-neutral-100 pl-1">
                    <p className="text-xs font-bold text-neutral-800">
                      {order.serviceTitle}
                    </p>
                    <p className="text-xs font-bold text-[#086358] mt-0.5">
                      {order.price}
                    </p>
                  </div>

                  {/* Waktu & Lokasi */}
                  <div className="mt-2 space-y-1 text-[10.5px] text-neutral-500 pl-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-neutral-400 shrink-0" />
                      <span>{order.date} {order.time ? `• ${order.time}` : ""}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-neutral-400 shrink-0" />
                      <span className="truncate max-w-[280px]">{order.address}</span>
                    </div>
                  </div>

                  {/* Footer Action */}
                  <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between pl-1">
                    <span className="text-[10px] text-neutral-400 font-medium">
                      Ketuk untuk rincian
                    </span>
                    <div className="flex items-center text-xs font-bold text-[#086358]">
                      <span>{isOngoing ? "Lanjutkan Layanan" : "Lihat Detail"}</span>
                      <ChevronRight className="w-4 h-4 ml-0.5" />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ========================================================================= */}
        {/* BOTTOM NAVIGATION MITRA TERAPIS                                           */}
        {/* ========================================================================= */}
        <div className="bg-[#086358] py-2 px-8 flex items-center justify-around text-white shrink-0">
          <button
            type="button"
            onClick={() => router.push("/terapis/dashboard")}
            className="p-1.5 flex flex-col items-center opacity-70 hover:opacity-100 transition-all cursor-pointer"
          >
            <LayoutGrid className="w-5 h-5 stroke-[2]" />
          </button>

          <button
            type="button"
            onClick={() => router.push("/terapis/notifikasi")}
            className="p-1.5 relative flex flex-col items-center opacity-70 hover:opacity-100 transition-all cursor-pointer"
          >
            <div className="relative">
              <Bell className="w-5 h-5 stroke-[2]" />
              <span className="absolute 0 top-0 right-0 w-1.5 h-1.5 rounded-full bg-red-500 ring-2 ring-[#086358]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => router.push("/terapis/profil")}
            className="p-1.5 flex flex-col items-center opacity-70 hover:opacity-100 transition-all cursor-pointer"
          >
            <UserIcon className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* iOS Home Indicator Bar */}
        <div className="bg-[#086358] pb-1 flex justify-center">
          <div className="w-32 h-1 bg-white/40 rounded-full" />
        </div>

      </main>
    </div>
  );
}
