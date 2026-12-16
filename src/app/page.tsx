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
        
        {/* iOS Status Bar on White Background */}
        <div className="bg-white shrink-0">
          <IPhoneStatusBar theme="dark" time="9:41" />
        </div>

        {/* Top App Header with Smooth Flowing Diagonal Wave */}
        <div
          className="relative w-full overflow-hidden shrink-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 95% at 10% 108%, rgba(255,255,255,0.40) 0%, rgba(255,255,255,0.14) 45%, rgba(255,255,255,0) 78%), radial-gradient(ellipse 55% 70% at 92% 115%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0) 72%), radial-gradient(ellipse 50% 60% at 62% 0%, rgba(2,62,58,0.45) 0%, rgba(2,62,58,0) 75%), linear-gradient(165deg, #055E58 0%, #0B736A 52%, #2F9286 100%)",
          }}
        >
          {/* Header Bar */}
          <div className="pt-4 pb-14 px-5 flex items-start justify-between gap-2 text-white relative z-10">
            <h1 className="text-[13.5px] font-medium tracking-normal whitespace-nowrap pt-2">
              Selamat Datang di Pijat.in
            </h1>

            {/* Right Icons: Tampilkan Keranjang & Profil HANYA jika sudah login */}
            {isLoggedIn ? (
              <div className="flex items-start gap-4 shrink-0">
                {/* Solid White Shopping Bag Icon with Red Dot */}
                <Link
                  href="/keranjang"
                  className="relative mt-1.5 text-white hover:opacity-90 active:scale-95 transition-all shrink-0 flex items-center justify-center w-7 h-7"
                  aria-label="Keranjang Belanja"
                >
                  <svg className="w-[24px] h-[24px]" viewBox="0 0 24 24" fill="none">
                    {/* Top white handle arc */}
                    <path
                      d="M8.5 8.5V7.5C8.5 5.57 10.07 4 12 4C13.93 4 15.5 5.57 15.5 7.5V8.5"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Solid white rounded bag body */}
                    <rect x="4" y="8" width="16" height="12.5" rx="2.8" fill="white" />
                    {/* Curved inner U-cutout showing teal background */}
                    <path
                      d="M8.3 8.2C8.3 10.45 9.96 12.2 12 12.2C14.04 12.2 15.7 10.45 15.7 8.2"
                      stroke="#076B62"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                    />
                  </svg>
                  {totalCartCount > 0 && (
                    <span className="absolute top-1.5 left-0 w-2 h-2 rounded-full bg-[#FF1A1A]" />
                  )}
                </Link>

                {/* Solid White Profile Circle with Dark Teal Silhouette */}
                <div
                  onClick={() => router.push("/akun")}
                  className="flex flex-col items-center cursor-pointer hover:opacity-90 active:scale-95 transition-all text-center shrink-0"
                >
                  <div className="w-[34px] h-[34px] rounded-full bg-white flex items-center justify-center shadow-xs">
                    <svg className="w-[34px] h-[34px]" viewBox="0 0 36 36" fill="none">
                      {/* Head circle centered with generous white margin */}
                      <circle cx="18" cy="12.8" r="4.1" fill="#0B6A5F" />
                      {/* Floating crescent shoulders inside circle */}
                      <path
                        d="M9.6 25.1C11.4 21.1 14.4 19.2 18 19.2C21.6 19.2 24.6 21.1 26.4 25.1C24.2 27.1 21.2 28.2 18 28.2C14.8 28.2 11.8 27.1 9.6 25.1Z"
                        fill="#0B6A5F"
                      />
                    </svg>
                  </div>
                  <div className="flex flex-col items-center mt-0.5 leading-tight">
                    <span className="text-[9.5px] font-bold text-white whitespace-nowrap max-w-[80px] truncate">
                      {displayName}
                    </span>
                    <span className="text-[7px] text-teal-50/90 whitespace-nowrap">
                      ID : {user?.id ? user.id.replace(/-/g, "").slice(0, 7).toUpperCase() : "AV06798"}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Smooth Diagonal S-Wave Curve matching reference */}
          <svg
            viewBox="0 0 400 64"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 w-full h-[60px] pointer-events-none"
          >
            <path
              d="M0,14 C95,-2 245,62 400,34 L400,64 L0,64 Z"
              fill="#ffffff"
            />
          </svg>
        </div>

        {/* Scrollable Main Content */}
        <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-5 relative z-10 -mt-9">
          
          {/* Section: Penawaran Menarik */}
          <div>
            <h2 className="text-[13.5px] font-semibold text-neutral-800 mb-3.5 pl-2 tracking-tight">
              Penawaran Menarik
            </h2>
            
            {/* Promo Card Carousel / Banner */}
            <div className="flex gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-2">
              {/* Banner 1 */}
              <div className="min-w-[292px] w-[292px] h-[142px] rounded-2xl bg-[#EFFCF9] flex items-center justify-between relative overflow-hidden shadow-[0_4px_14px_rgba(0,0,0,0.07)] shrink-0">
                {/* Soft Mint Semicircle Accent + Image Terapis */}
                <div className="w-[126px] h-full overflow-hidden shrink-0 relative rounded-r-full bg-[#97E6D5]">
                  <img
                    src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=300&q=80"
                    alt="Promo"
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Banner Text & Button */}
                <div className="flex-1 px-3 py-4 flex flex-col justify-center gap-3 h-full relative z-10">
                  <p className="text-[10.5px] font-semibold text-[#0E7A6C] leading-snug">
                    Nikmati pengalaman pijat profesional di rumah anda
                  </p>
                  <div className="flex justify-center">
                    <button
                      onClick={handleOrderClick}
                      className="px-3 py-1.5 bg-white border border-[#4DCBB6] text-[#1CA38F] text-[9.5px] font-medium rounded-md hover:bg-teal-50 active:scale-95 transition-all cursor-pointer"
                    >
                      Pesan Sekarang
                    </button>
                  </div>
                </div>

                {/* Botanical leaves deco bottom-left of text */}
                <div className="absolute left-[116px] bottom-0 w-10 h-10 pointer-events-none opacity-65">
                  <svg viewBox="0 0 40 40" fill="none">
                    <path d="M8 38 C12 24, 22 14, 34 6" stroke="#2EB8A3" strokeWidth="1.2"/>
                    <ellipse cx="14" cy="24" rx="2.5" ry="4" transform="rotate(-35 14 24)" fill="#7ADACA"/>
                    <ellipse cx="22" cy="17" rx="2" ry="3.5" transform="rotate(-30 22 17)" fill="#7ADACA"/>
                    <ellipse cx="20" cy="28" rx="3.5" ry="2" transform="rotate(-15 20 28)" fill="#52C8B5"/>
                  </svg>
                </div>

                {/* Botanical leaves deco top-right */}
                <div className="absolute right-0 top-0 w-16 h-16 pointer-events-none opacity-55">
                  <svg viewBox="0 0 60 60" fill="none">
                    <path d="M58 6 C42 12, 28 24, 18 42" stroke="#2EB8A3" strokeWidth="1.2"/>
                    <path d="M56 18 C44 22, 34 32, 28 48" stroke="#2EB8A3" strokeWidth="1"/>
                    <circle cx="44" cy="14" r="2.2" fill="#7ADACA"/>
                    <circle cx="34" cy="22" r="2" fill="#52C8B5"/>
                    <circle cx="48" cy="26" r="2.2" fill="#7ADACA"/>
                    <circle cx="38" cy="34" r="1.8" fill="#52C8B5"/>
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
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B665B]/95 via-[#118073]/40 to-transparent" />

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
                    className="bg-[#EEFBF8] border border-[#D8F3EC] rounded-2xl overflow-hidden flex items-center justify-between hover:border-[#2EB8A3]/50 transition-all"
                  >
                    {/* Left: Thumbnail flush */}
                    <div className="w-[82px] self-stretch overflow-hidden shrink-0 bg-neutral-100">
                      <img
                        src={order.imgUrl}
                        alt={order.title}
                        className="w-full h-full object-cover min-h-[78px]"
                      />
                    </div>

                    {/* Middle: Title & Details */}
                    <div className="flex-1 min-w-0 px-3 py-2.5">
                      <h3 className="text-[11px] font-bold text-neutral-800 truncate leading-snug">
                        {order.title}
                      </h3>
                      <p className="text-[9.5px] text-neutral-500 mt-0.5">
                        {order.therapist}
                      </p>
                      <p className="text-[8.5px] text-neutral-400 mt-0.5">
                        {order.date}
                      </p>
                    </div>

                    {/* Right: Order ID & Button */}
                    <div className="flex flex-col items-end justify-between self-stretch shrink-0 pr-3 py-2.5">
                      <span className="text-[9.5px] font-semibold text-neutral-600">
                        ID {order.id}
                      </span>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-[9.5px] font-medium text-[#1FA892] bg-white border border-[#BFEBE2] hover:bg-teal-50 px-2.5 py-0.5 rounded-md active:scale-95 transition-all cursor-pointer"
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
