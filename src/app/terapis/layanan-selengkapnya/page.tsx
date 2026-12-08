"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Users, 
  User as UserIcon 
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart, OrderItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { isOrderAvailableForTherapist, getCurrentTherapistGender } from "@/lib/therapistOrderStore";

export default function LayananSelengkapnyaPage() {
  const router = useRouter();
  const { orders: cartOrders, allOrders: contextAllOrders } = useCart();
  const { user } = useAuth();
  const therapistName = user?.name || "Antares Bima Kusuma";
  const therapistGender = getCurrentTherapistGender(user);

  // State pesanan lengkap dari API / CartContext
  const [liveOrders, setLiveOrders] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders");
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          if (isMounted) {
            const sourceOrders = contextAllOrders && contextAllOrders.length > 0 ? contextAllOrders : cartOrders;
            const existingIds = new Set(json.data.map((d: any) => d.id));
            const extraCart = sourceOrders.filter((c) => !existingIds.has(c.id));
            setLiveOrders([...json.data, ...extraCart]);
          }
        } else {
          const sourceOrders = contextAllOrders && contextAllOrders.length > 0 ? contextAllOrders : cartOrders;
          if (isMounted) setLiveOrders(sourceOrders);
        }
      } catch {
        const sourceOrders = contextAllOrders && contextAllOrders.length > 0 ? contextAllOrders : cartOrders;
        if (isMounted) setLiveOrders(sourceOrders);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchOrders();
    return () => {
      isMounted = false;
    };
  }, [cartOrders, contextAllOrders]);

  // Hanya tampilkan pesanan real yang valid dan tersedia untuk terapis (sesuai gender)
  const displayItems = React.useMemo(() => {
    return liveOrders
      .filter((order) => isOrderAvailableForTherapist(order, therapistName, therapistGender))
      .map((order) => ({
        id: order.id,
        name:
          order.customerName ||
          (order.customerEmail ? order.customerEmail.split("@")[0] : undefined) ||
          "Klien Pijat.In",
        customerName: order.customerName,
        peopleCount: order.items?.length || 1,
        date: order.date || "Hari Ini",
        status: order.status === "Diproses" ? "Menunggu..." : order.status,
        therapist: order.therapist,
        isReal: true,
      }));
  }, [liveOrders, therapistName, therapistGender]);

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
        {/* TOP NAVIGATION BAR                                                        */}
        {/* ========================================================================= */}
        <div className="px-5 pt-3 pb-3 flex items-center gap-1.5 shrink-0 bg-white border-b border-neutral-100">
          <button
            type="button"
            onClick={() => router.push("/terapis/dashboard")}
            className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
            aria-label="Kembali ke Dashboard Terapis"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
          <h1 className="text-xs font-bold text-neutral-900 tracking-tight">
            Layanan Selengkapnya
          </h1>
        </div>

        {/* ========================================================================= */}
        {/* SCROLLABLE ORDER CARDS LIST                                               */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2.5">
          {displayItems.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center justify-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
                <Users className="w-6 h-6 stroke-[1.5]" />
              </div>
              <p className="text-xs font-semibold text-neutral-700">
                Belum ada pesanan layanan yang masuk
              </p>
              <p className="text-[10px] text-neutral-400 max-w-[220px]">
                Pesanan baru dari klien akan otomatis muncul di sini.
              </p>
            </div>
          ) : (
            displayItems.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                onClick={() => {
                  router.push(`/terapis/pesanan-layanan/${item.id}`);
                }}
                className="p-3 bg-neutral-50/80 hover:bg-white rounded-2xl border border-neutral-150 shadow-[0_2px_6px_rgba(0,0,0,0.03)] flex items-center justify-between hover:border-[#489F90] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  {/* Avatar Icon Bulat */}
                  <div className="w-10 h-10 rounded-full border border-neutral-200 bg-white flex items-center justify-center text-[#086358] shrink-0">
                    <UserIcon className="w-5 h-5 stroke-[1.8]" />
                  </div>

                  {/* Info Pemesan */}
                  <div>
                    <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-neutral-500">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3 text-neutral-400" />
                        <span>{item.peopleCount}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3 text-neutral-400 stroke-current fill-none" viewBox="0 0 24 24">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2"/>
                          <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2"/>
                          <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2"/>
                          <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2"/>
                        </svg>
                        <span>{item.date}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Text */}
                <span className="text-[10px] font-medium text-[#086358] shrink-0">
                  {item.status}
                </span>
              </div>
            ))
          )}
        </div>

        {/* iOS Home Indicator Bar */}
        <div className="pb-1.5 pt-1 flex justify-center bg-white shrink-0">
          <div className="w-32 h-1 bg-neutral-300 rounded-full" />
        </div>
      </main>
    </div>
  );
}

