"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ChevronLeft, 
  CheckCircle2
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart, OrderItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { mapOrderToTherapistCards, getCurrentTherapistGender } from "@/lib/therapistOrderStore";

function PesananLayananDetailContent() {
  const router = useRouter();
  const params = useParams();
  const { allOrders, orders } = useCart();
  const { user } = useAuth();
  const therapistName = user?.name || "Antares Bima Kusuma";
  const therapistGender = getCurrentTherapistGender(user);
  const orderId = (params?.id as string) || "";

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

  const items = useMemo(() => {
    if (!matchedOrder) return [];
    return mapOrderToTherapistCards(matchedOrder);
  }, [matchedOrder]);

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
        {/* TOP BREADCRUMB NAVIGATION: < Pesanan Layanan > Detail                    */}
        {/* ========================================================================= */}
        <div className="px-5 pt-3.5 pb-2.5 flex items-center gap-1.5 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => router.push("/terapis/layanan-selengkapnya")}
            className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
            aria-label="Kembali"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>
          <div className="flex items-center gap-1 text-[11px]">
            <button
              onClick={() => router.push("/terapis/layanan-selengkapnya")}
              className="font-bold text-neutral-800 hover:text-[#086358] cursor-pointer"
            >
              Pesanan Layanan
            </button>
            <span className="text-neutral-400 font-bold">&gt;</span>
            <span className="font-bold text-[#086358]">Detail</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* ORDER CARDS LIST (Background abu sangat soft & border rounded persis foto) */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-4 pt-1.5 pb-8 space-y-4 scrollbar-none">
          {items.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <p className="text-xs font-semibold text-neutral-700">
                Detail pesanan tidak ditemukan.
              </p>
              <button
                type="button"
                onClick={() => router.push("/terapis/dashboard")}
                className="px-4 py-2 rounded-full bg-[#086358] text-white text-[11px] font-bold cursor-pointer"
              >
                Kembali ke Dashboard
              </button>
            </div>
          ) : (
            items.map((item) => {
              return (
              <div
                key={item.id}
                className="bg-[#f6f7f8] rounded-[24px] px-4 py-4 space-y-2.5 shadow-none"
              >
                {/* Header Kartu: Nama & ID Pesanan vs Status Menunggu... */}
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-[12px] font-bold text-neutral-900 leading-tight">
                      {item.customerName}
                    </h2>
                    <p className="text-[9px] font-bold text-neutral-800 mt-0.5 tracking-tight">
                      ID Pesanan {item.orderId}
                    </p>
                  </div>
                  <span className="text-[8.5px] font-semibold tracking-tight text-[#7ea9cb]">
                    {item.status}
                  </span>
                </div>

                {/* Badge Gender: Icon Kotak Rounded Tipis Pink/Biru sesuai foto */}
                <div className="pt-0.5">
                  {item.gender === "female" ? (
                    <div className="w-6 h-6 rounded-[7px] bg-[#fdf2f5] border border-[#f5b8cb] flex items-center justify-center text-[#e93e8c]">
                      {/* Female symbol ♀ */}
                      <svg className="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2.5">
                        <circle cx="12" cy="8.5" r="4.5" />
                        <line x1="12" y1="13" x2="12" y2="20.5" />
                        <line x1="8.5" y1="17" x2="15.5" y2="17" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-[7px] bg-[#f0f7fe] border border-[#b2d7f8] flex items-center justify-center text-[#2185d0]">
                      {/* Male symbol ♂ */}
                      <svg className="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2.5">
                        <circle cx="10" cy="14" r="4.5" />
                        <line x1="13.2" y1="10.8" x2="18.5" y2="5.5" />
                        <line x1="14" y1="5.5" x2="18.5" y2="5.5" />
                        <line x1="18.5" y1="5.5" x2="18.5" y2="10" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Layanan Utama & Harga */}
                <div className="flex items-baseline justify-between text-[11px] pt-1">
                  <div className="text-neutral-800">
                    <span className="font-bold">{item.serviceTitle}</span>{" "}
                    <span className="text-neutral-700 font-normal">
                      ({item.serviceDuration})
                    </span>
                  </div>
                  <span className="font-bold text-neutral-800 text-[11px]">
                    {item.servicePrice}
                  </span>
                </div>

                {/* Layanan Tambahan + Durasi */}
                {item.addons && item.addons.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[9px] text-neutral-500 font-normal">
                      Layanan Tambahan + Durasi
                    </p>
                    {item.addons.map((add, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-[10px] text-neutral-800"
                      >
                        <div>
                          <span className="font-bold">{add.name}</span>{" "}
                          <span className="font-normal text-neutral-700">({add.duration})</span>
                        </div>
                        <span className="font-bold text-neutral-800 text-[10.5px]">{add.price}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tanggal Pelaksanaan & Jadwal */}
                <div className="pt-0.5">
                  <p className="text-[9px] text-neutral-500 font-normal">
                    Tanggal Pelaksanaan
                  </p>
                  <p className="text-[9.5px] font-bold text-neutral-800 mt-0.5 tracking-tight">
                    {item.executionDate} | {item.executionTime} | {item.totalDuration}
                  </p>
                </div>

                {/* Total Harga (Teks Total di atas, nominal bold di bawah sejajar kanan) */}
                <div className="text-right -mt-0.5">
                  <p className="text-[8.5px] text-neutral-500 font-normal">Total</p>
                  <p className="text-[13px] font-black text-neutral-900 leading-tight tracking-tight">
                    {item.totalPrice}
                  </p>
                </div>

                {/* Tombol Ambil Pesanan (Rounded Pill Hijau Tua Pekat #086358 / #0b5f56) */}
                <div className="pt-0.5 pb-0.5">
                  {item.isSlotCompleted ? (
                    <div className="h-[29px] px-4 rounded-full text-[10px] font-bold flex items-center justify-center gap-1 bg-neutral-100 text-neutral-500 border border-neutral-200">
                      <span>Slot Selesai</span>
                    </div>
                  ) : item.isSlotTaken ? (
                    item.assignedTherapistName === therapistName ? (
                      <button
                        type="button"
                        onClick={() => {
                          router.push(`/terapis/pesanan-saya/${orderId}?item=${item.id}`);
                        }}
                        className="h-[29px] px-4 rounded-full text-[10px] font-bold flex items-center justify-center gap-1 bg-[#086358] hover:bg-[#064d44] text-white active:scale-95 transition-all cursor-pointer shadow-xs"
                      >
                        <span>Lihat Pesanan Saya</span>
                      </button>
                    ) : (
                      <div className="h-[29px] px-4 rounded-full text-[10px] font-bold flex items-center justify-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <span>Sudah Diambil {item.assignedTherapistName ? `(${item.assignedTherapistName})` : ""}</span>
                      </div>
                    )
                  ) : (() => {
                      const isMaleSlot = item.gender === "male";
                      const isMaleTherapist = therapistGender.toLowerCase().includes("laki");
                      const isGenderMatch = isMaleSlot === isMaleTherapist;

                      if (!isGenderMatch) {
                        return (
                          <div className="h-[29px] px-4 rounded-full text-[10px] font-semibold flex items-center justify-center gap-1 bg-neutral-100 text-neutral-400 border border-neutral-200">
                            <span>Khusus Terapis {isMaleSlot ? "Laki-Laki" : "Perempuan"}</span>
                          </div>
                        );
                      }

                      return (
                        <button
                          type="button"
                          onClick={() => {
                            router.push(`/terapis/pesanan-layanan/${orderId}/ambil?item=${item.id}`);
                          }}
                          className="h-[29px] px-5 rounded-full text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer bg-[#086358] hover:bg-[#064d44] active:scale-95 text-white"
                        >
                          <span>Ambil Pesanan</span>
                        </button>
                      );
                    })()}
                </div>
              </div>
              );
            })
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

export default function PesananLayananDetailPage() {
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
      <PesananLayananDetailContent />
    </Suspense>
  );
}
