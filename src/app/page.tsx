"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  User, 
  ChevronLeft,
  X,
  ShoppingBag,
  Calendar,
  Clock,
  MapPin,
  CreditCard,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import BottomNav from "@/components/BottomNav";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import RequireLoginModal from "@/components/RequireLoginModal";
import { useAuth } from "@/context/AuthContext";
import { useCart, OrderItem } from "@/context/CartContext";

interface ServiceItem {
  id: string;
  title: string;
  desc: string;
  price: string;
  duration: string;
  imgUrl: string;
}

const REGULAR_SERVICES: ServiceItem[] = [
  {
    id: "1",
    title: "Full Body Massage",
    desc: "Pijat di seluruh bagian tubuh... Lihat selengkapnya",
    price: "IDR 100k",
    duration: "/60menit",
    imgUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "2",
    title: "Hot Stone Massage",
    desc: "Nikmati sensasi hangat yang... Lihat selengkapnya",
    price: "IDR 150k",
    duration: "/60menit",
    imgUrl: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const { totalCartCount, orders } = useCart();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);

  const handleOrderClick = () => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
    } else {
      router.push("/layanan");
    }
  };

  // Jika akun yang sedang login adalah Terapis, langsung arahkan ke Dashboard Terapis
  useEffect(() => {
    if (!isLoggedIn) return;
    const savedRole = typeof window !== "undefined" ? localStorage.getItem("pijatin_user_role") : null;
    if (user?.role === "terapis" || user?.role === "therapist" || savedRole === "terapis") {
      router.replace("/terapis/dashboard");
    }
  }, [isLoggedIn, user?.role, router]);

  const displayName = user?.name || "Customer";

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Top App Header with Smooth Flowing Wave & iPhone Status Bar */}
        <div className="relative w-full overflow-hidden shrink-0 bg-gradient-to-r from-[#086358] via-[#097367] to-[#0A8072]">
          
          {/* iOS Status Bar */}
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Bar */}
          <div className="pt-2 pb-5 px-5 flex items-center justify-between text-white">
            <h1 className="text-sm font-semibold tracking-wide">
              Selamat Datang di Pijat.In
            </h1>

            {/* Right Icons: Tampilkan Keranjang & Profil HANYA jika sudah login */}
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                {/* Shopping Bag Icon with Badge */}
                <Link
                  href="/keranjang"
                  className="relative p-1.5 text-white/90 hover:text-white active:scale-95 transition-all"
                  aria-label="Keranjang Belanja"
                >
                  <ShoppingBag className="w-5 h-5 stroke-[2]" />
                  {totalCartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                      {totalCartCount}
                    </span>
                  )}
                </Link>

                {/* User Profile Pill */}
                <div 
                  onClick={() => router.push("/akun")}
                  className="flex flex-col items-center cursor-pointer hover:opacity-90 active:scale-95 transition-all text-center"
                >
                  <div className="w-7 h-7 rounded-full border border-white/70 bg-white/20 flex items-center justify-center overflow-hidden">
                    <User className="w-4 h-4 text-white stroke-[2.2]" />
                  </div>
                  <div className="flex flex-col items-center mt-0.5 leading-tight">
                    <span className="text-[10px] font-semibold text-white">
                      {displayName}
                    </span>
                    <span className="text-[8px] text-teal-100/80">
                      Customer
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Smooth Bottom Curve Wave */}
          <div className="w-full h-4 bg-white rounded-t-[28px] -mt-1" />
        </div>

        {/* Scrollable Main Content */}
        <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-5">
          
          {/* Section: Penawaran Menarik */}
          <div>
            <h2 className="text-xs font-bold text-neutral-800 mb-2.5">
              Penawaran Menarik
            </h2>
            
            {/* Promo Card Carousel / Banner */}
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {/* Banner 1 */}
              <div className="min-w-[280px] w-[280px] h-[130px] rounded-2xl bg-[#E8F8F5] border border-teal-100 p-3.5 flex items-center justify-between relative overflow-hidden shadow-2xs shrink-0">
                {/* Image Terapis */}
                <div className="w-[88px] h-[105px] rounded-xl overflow-hidden shrink-0 relative bg-teal-200">
                  <img
                    src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=300&q=80"
                    alt="Promo"
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Banner Text & Button */}
                <div className="flex-1 pl-3 flex flex-col justify-between h-full py-0.5">
                  <p className="text-[11px] font-semibold text-[#0B5C52] leading-tight">
                    Nikmati pengalaman pijat profesional di rumah anda
                  </p>
                  <div>
                    <button
                      onClick={handleOrderClick}
                      className="px-3 py-1 bg-white border border-[#2EB8A3] text-[#0B5C52] text-[10px] font-bold rounded-lg hover:bg-teal-50 active:scale-95 transition-all shadow-2xs cursor-pointer"
                    >
                      Pesan Sekarang
                    </button>
                  </div>
                </div>

                {/* Botanical leaves deco in banner */}
                <div className="absolute right-0 top-0 w-12 h-12 pointer-events-none opacity-40">
                  <svg viewBox="0 0 50 50" fill="none">
                    <path d="M45 5 C35 15, 25 35, 30 45" stroke="#2EB8A3" strokeWidth="2"/>
                    <circle cx="28" cy="18" r="3" fill="#2EB8A3"/>
                    <circle cx="38" cy="28" r="2.5" fill="#2EB8A3"/>
                  </svg>
                </div>
              </div>

              {/* Banner 2 (Diskon / Promo) */}
              <div className="min-w-[260px] w-[260px] h-[130px] rounded-2xl bg-[#F0FDF4] border border-emerald-100 p-3.5 flex items-center justify-between relative overflow-hidden shadow-2xs shrink-0">
                <div className="w-[88px] h-[105px] rounded-xl overflow-hidden shrink-0 relative bg-emerald-200">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80"
                    alt="Diskon Spesial"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 pl-3 flex flex-col justify-between h-full py-0.5">
                  <p className="text-[11px] font-semibold text-emerald-900 leading-tight">
                    Diskon s.d 30% untuk reservasi pertama anda!
                  </p>
                  <div>
                    <button
                      onClick={handleOrderClick}
                      className="px-3 py-1 bg-white border border-emerald-500 text-emerald-800 text-[10px] font-bold rounded-lg hover:bg-emerald-50 active:scale-95 transition-all shadow-2xs cursor-pointer"
                    >
                      Klaim Promo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Layanan */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-bold text-neutral-800">
                Layanan
              </h2>
              <Link 
                href="/layanan"
                className="text-[11px] font-semibold text-[#2EB8A3] hover:underline cursor-pointer"
              >
                Selengkapnya
              </Link>
            </div>

            {/* Grid 2 Columns of Services */}
            <div className="grid grid-cols-2 gap-3">
              {REGULAR_SERVICES.map((service) => (
                <div
                  key={service.id}
                  onClick={() => router.push("/layanan")}
                  className="relative rounded-2xl overflow-hidden h-[180px] shadow-sm cursor-pointer group active:scale-[0.98] transition-transform"
                >
                  {/* Service Photo Background */}
                  <img
                    src={service.imgUrl}
                    alt={service.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Teal Gradient Overlay for Readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#063F38]/95 via-[#063F38]/50 to-transparent" />

                  {/* Card Content Overlay */}
                  <div className="absolute inset-0 p-2.5 flex flex-col justify-end text-white">
                    <h3 className="text-[11px] font-bold leading-snug drop-shadow-xs">
                      {service.title}
                    </h3>
                    <p className="text-[9px] text-teal-100/90 line-clamp-2 mt-0.5 leading-tight">
                      {service.desc}
                    </p>
                    <div className="mt-1.5 flex items-baseline">
                      <span className="text-[10px] font-extrabold text-white">
                        {service.price}
                      </span>
                      <span className="text-[9px] text-teal-200">
                        {service.duration}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Terakhir Dipesan - HANYA tampil jika sudah login dan ada riwayat pesanan */}
          {isLoggedIn && orders.length > 0 && (
            <div className="pt-1">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs font-bold text-neutral-800">
                  Terakhir Dipesan
                </h2>
                <Link
                  href="/riwayat"
                  className="text-[11px] font-semibold text-[#2EB8A3] hover:underline"
                >
                  Selengkapnya
                </Link>
              </div>

              {/* List of Recent Orders matching screenshot */}
              <div className="space-y-3">
                {orders.slice(0, 2).map((order, index) => (
                  <div
                    key={`${order.id}-${index}`}
                    className="bg-white border border-neutral-100 rounded-2xl p-2.5 shadow-2xs flex items-center justify-between gap-2.5 hover:border-teal-100 transition-all"
                  >
                    {/* Left: Thumbnail */}
                    <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-neutral-100">
                      <img
                        src={order.imgUrl}
                        alt={order.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Middle: Title & Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[11px] font-bold text-neutral-800 truncate leading-snug">
                        {order.title}
                      </h3>
                      <p className="text-[10px] text-neutral-500 mt-0.5">
                        {order.therapist}
                      </p>
                      <p className="text-[9px] text-neutral-400 mt-0.5">
                        {order.date}
                      </p>
                    </div>

                    {/* Right: Order ID & Button */}
                    <div className="flex flex-col items-end justify-between self-stretch shrink-0 py-0.5">
                      <span className="text-[10px] font-semibold text-neutral-600">
                        ID {order.id}
                      </span>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-[10px] font-medium text-[#2EB8A3] border border-[#2EB8A3]/40 hover:bg-teal-50 px-2 py-0.5 rounded-md active:scale-95 transition-all cursor-pointer"
                      >
                        Lihat Pesanan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar */}
        <BottomNav activeTab="beranda" hasUnreadNotification={isLoggedIn} />

        {/* ========================================================================= */}
        {/* MODAL DETAIL PESANAN ("Lihat Pesanan") */}
        {/* ========================================================================= */}
        {selectedOrder && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-5 animate-in fade-in duration-200">
            <div className="relative w-full max-w-[360px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl flex flex-col animate-in slide-in-from-bottom-5 duration-200 max-h-[85vh] overflow-y-auto">
              
              {/* Header Modal */}
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div>
                  <span className="text-[10px] font-medium text-neutral-400">
                    ID Pesanan: {selectedOrder.id}
                  </span>
                  <h3 className="text-sm font-bold text-neutral-800">
                    Detail Pesanan
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 text-neutral-400 hover:text-neutral-700 active:scale-95 rounded-full hover:bg-neutral-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status Pill */}
              <div className="mt-3.5 flex items-center justify-between bg-teal-50 border border-teal-100 rounded-xl p-2.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0B5C52]" />
                  <span className="text-[11px] font-semibold text-[#0B5C52]">
                    Status: {selectedOrder.status}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-[#0B5C52]">
                  {selectedOrder.formattedPrice}
                </span>
              </div>

              {/* Order Info Details */}
              <div className="mt-4 space-y-3 text-left">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-neutral-100 mt-0.5">
                    <img
                      src={selectedOrder.imgUrl || "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80"}
                      alt={selectedOrder.title || "Layanan"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-neutral-800">
                      {selectedOrder.title}
                    </h4>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {selectedOrder.therapist || "Terapis Pijat.In"} {selectedOrder.therapistGender && `(${selectedOrder.therapistGender})`}
                    </p>
                  </div>
                </div>

                {/* Sub-items if any */}
                {selectedOrder.items && selectedOrder.items.length > 0 && (
                  <div className="border-t border-neutral-100 pt-2 space-y-1.5">
                    <span className="text-[10px] font-bold text-neutral-700 block">Rincian Layanan:</span>
                    {selectedOrder.items.map((sub, sIdx) => (
                      <div key={sIdx} className="bg-neutral-50 rounded-lg p-2 text-[10px]">
                        <div className="flex justify-between font-semibold text-neutral-800">
                          <span>{sub.title} {sub.duration ? `(${sub.duration})` : ""}</span>
                          <span>x{sub.qty}</span>
                        </div>
                        {sub.addons && sub.addons.length > 0 && (
                          <p className="text-neutral-500 text-[9px] mt-0.5">
                            Tambahan: {sub.addons.join(", ")}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-dashed border-neutral-200 pt-3 space-y-2 text-[11px]">
                  <div className="flex items-center gap-2 text-neutral-600">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <span>Tanggal: {selectedOrder.date}</span>
                  </div>
                  {selectedOrder.time && (
                    <div className="flex items-center gap-2 text-neutral-600">
                      <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <span>Waktu: {selectedOrder.time}</span>
                    </div>
                  )}
                  <div className="flex items-start gap-2 text-neutral-600">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{selectedOrder.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-neutral-600">
                    <CreditCard className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <span>Metode: {selectedOrder.paymentMethod}</span>
                  </div>
                </div>
              </div>

              {/* Close Button */}
              <div className="mt-5 pt-3 border-t border-neutral-100 flex gap-2">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-xl active:scale-95 transition-all"
                >
                  Tutup
                </button>
                <button
                  onClick={() => {
                    setSelectedOrder(null);
                    router.push("/layanan");
                  }}
                  className="flex-1 py-2.5 bg-[#0B5C52] hover:bg-[#08473f] text-white text-xs font-semibold rounded-xl active:scale-95 transition-all"
                >
                  Pesan Lagi
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* POPUP / MODAL LOGIN PERSIS FRAME 1261153634 */}
        {/* ========================================================================= */}
        <RequireLoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
        />

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
      </main>
    </div>
  );
}
