"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
} from "lucide-react";
import EmptyStateIllustration from "@/components/EmptyStateIllustration";
import BottomNav from "@/components/BottomNav";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { getScheduleOverdueStatus } from "@/lib/therapistOrderStore";

type FilterTab = "Semua" | "Menunggu" | "Dijadwalkan" | "Selesai" | "Dibatalkan";

export default function RiwayatPage() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const { orders } = useCart();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("Semua");

  const displayOrders = !isLoggedIn
    ? []
    : orders.map((o) => {
        // Cek status real-time dari metadata pesanan terapis di localStorage
        let therapistMeta: any = null;
        if (typeof window !== "undefined") {
          try {
            const metaStr = localStorage.getItem("pijatin_therapist_orders_meta");
            if (metaStr) {
              const meta = JSON.parse(metaStr);
              therapistMeta = meta[o.id] || null;
              if (therapistMeta?.status) {
                o = { ...o, status: therapistMeta.status };
              }
            }
          } catch {
            // ignore
          }
        }

        // Cek apakah jadwal sudah lewat > 1 jam tanpa terapis -> otomatis Dibatalkan
        const overdue = getScheduleOverdueStatus(o.date, o.time, therapistMeta);
        if (overdue.isAutoCancelled && o.status !== "Selesai" && o.status !== "Dibatalkan") {
          o = { ...o, status: "Dibatalkan" };
        }

        // Gunakan status standar yang sama untuk pesanan 1 maupun 2 terapis
        let customStatusLabel = o.status === "Diproses" ? "Dijadwalkan" : o.status;

        if (overdue.isAutoCancelled && o.status === "Dibatalkan") {
          customStatusLabel = "Dibatalkan";
        }

        return { ...o, customStatusLabel, therapistMeta };
      }).filter((o) => {
        if (activeFilter === "Semua") return true;
        if (activeFilter === "Menunggu") {
          return o.status === "Menunggu" || o.status === "Menunggu Verifikasi";
        }
        if (activeFilter === "Dijadwalkan") {
          return o.status === "Diproses" || (o.status as string) === "Diambil";
        }
        return o.status === activeFilter;
      });

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Top Dark Teal Header Bar with iOS Status Bar */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Title */}
          <div className="pt-2 pb-3 px-4 flex items-center">
            <Link
              href="/"
              className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center"
              aria-label="Kembali ke Beranda"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </Link>
            <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
              Riwayat pesanan anda
            </h1>
          </div>
        </div>

        {/* Filter Tabs on White Background */}
        <div className="bg-white border-b-2 border-emerald-400 px-3 py-2.5 shrink-0">
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
            {(["Semua", "Menunggu", "Dijadwalkan", "Selesai", "Dibatalkan"] as FilterTab[]).map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  className={`px-3.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                    isActive
                      ? "bg-[#086358] text-white border-[#086358] shadow-2xs"
                      : "bg-white text-[#086358] border-[#086358] hover:bg-teal-50/50"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 pb-24">
          {!isLoggedIn ? (
            /* State Belum Login */
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-center px-4">
              <div className="mb-4">
                <EmptyStateIllustration />
              </div>
              <p className="text-xs font-bold text-neutral-800">
                Silakan login untuk melihat riwayat pesanan
              </p>
              <p className="text-[11px] text-neutral-500 mt-1 max-w-[240px]">
                Masuk ke akun Anda untuk mengecek status pesanan dan melakukan reschedule.
              </p>
              <Link
                href="/login"
                className="mt-4 px-6 py-2.5 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-sm"
              >
                Login Sekarang
              </Link>
            </div>
          ) : displayOrders.length === 0 ? (
            /* Empty State */
            <div className="flex-1 flex flex-col items-center justify-center py-24 text-center">
              <div className="mb-4">
                <EmptyStateIllustration />
              </div>
              <p className="text-xs font-semibold text-neutral-800 tracking-tight">
                Anda belum memiliki riwayat pemesanan
              </p>
            </div>
          ) : (
            /* Order List */
            <div className="space-y-3">
              {displayOrders.map((order, index) => (
                <div
                  key={`${order.id}-${index}`}
                  onClick={() => router.push(`/riwayat/${order.id}`)}
                  className="bg-white border border-neutral-300 rounded-xl p-3.5 shadow-2xs hover:border-[#086358] transition-all cursor-pointer"
                >
                  {/* Top row: Title + Red Status */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                      {(() => {
                        const totalQty = order.items
                          ? order.items.reduce((sum, it) => sum + (it.qty || 1), 0)
                          : 1;
                        const cleanTitle = order.title
                          .replace(/\s*\(Terapis\s*\d+\)/gi, "")
                          .replace(/\s*\(\+\d+\s*lainnya\)/gi, "")
                          .trim();
                        return totalQty > 1 ? `${cleanTitle} (${totalQty} Terapis)` : cleanTitle;
                      })()}
                    </h3>
                    <span
                      className={`text-[11px] font-semibold shrink-0 ${(() => {
                        const label = ((order as any).customStatusLabel || order.status || "").toLowerCase();
                        if (label.includes("batal")) return "text-red-500";
                        if (label.includes("selesai")) return "text-[#84CC16]";
                        if (label.includes("menunggu")) return "text-sky-500";
                        if (label.includes("berlangsung")) return "text-orange-500";
                        return "text-[#1FA892]";
                      })()}`}
                    >
                      {(order as any).customStatusLabel || (order.status === "Diproses" ? "Dijadwalkan" : order.status)}
                    </span>
                  </div>

                  {/* Middle row: Order ID */}
                  <p className="text-[11px] text-neutral-600 font-medium mt-1">
                    {order.id}
                  </p>

                  {/* Bottom row: Date / Time */}
                  <p className="text-[10px] text-neutral-500 mt-0.5">
                    {order.date}
                    {order.time ? `/ ${order.time}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar */}
        <BottomNav activeTab="riwayat" hasUnreadNotification={isLoggedIn} />

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
      </main>
    </div>
  );
}
