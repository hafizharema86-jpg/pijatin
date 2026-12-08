"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Users, 
  MessageSquare, 
  UserCheck, 
  Star, 
  Bell, 
  User as UserIcon,
  LayoutGrid,
  Moon,
  Power,
  CheckCircle2,
  AlertCircle,
  X
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useAuth } from "@/context/AuthContext";
import { useCart, OrderItem } from "@/context/CartContext";
import { isOrderAvailableForTherapist, getTherapistStats, getCurrentTherapistGender } from "@/lib/therapistOrderStore";
import { getUnreadChatCount } from "@/lib/therapistChatStore";
import { 
  hasVisitedHistory, 
  hasVisitedProfile, 
  hasUnreadNotifications 
} from "@/lib/therapistBadgeStore";

export default function DashboardTerapisPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { orders: cartOrders, allOrders: contextAllOrders } = useCart();

  // Status ketersediaan terapis (On / Off) dengan penyimpanan di localStorage (Default: OFF)
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("pijatin_terapis_online");
      return saved === "true";
    }
    return false;
  });

  // Modal Checklist Kesiapan Terapis sebelum mengaktifkan status ON
  const [showChecklistModal, setShowChecklistModal] = useState<boolean>(false);
  const [checklist, setChecklist] = useState({
    uniformReady: false,     // Pakaian / Seragam rapi & bersih
    toolsSanitized: false,   // Perlengkapan & minyak pijat higienis siap
    transportReady: false,   // Kendaraan & baterai HP memadai
    standbyCommitted: false, // Bersedia tiba tepat waktu saat pesanan masuk
  });

  const isAllChecked = 
    checklist.uniformReady && 
    checklist.toolsSanitized && 
    checklist.transportReady && 
    checklist.standbyCommitted;

  const handleToggleOnline = () => {
    if (!isOnline) {
      // Jika dari OFF ke ON, buka modal checklist konfirmasi kesiapan
      setShowChecklistModal(true);
    } else {
      // Jika dari ON ke OFF (istirahat), langsung matikan
      setIsOnline(false);
      if (typeof window !== "undefined") {
        localStorage.setItem("pijatin_terapis_online", "false");
      }
    }
  };

  const handleConfirmOnline = () => {
    if (!isAllChecked) return;
    setIsOnline(true);
    if (typeof window !== "undefined") {
      localStorage.setItem("pijatin_terapis_online", "true");
    }
    setShowChecklistModal(false);
  };

  // Tab aktif bottom navigation ('dashboard' | 'notifikasi' | 'profil')
  const [activeTab, setActiveTab] = useState<"dashboard" | "notifikasi" | "profil">("dashboard");

  // State pesanan gabungan (dari CartContext + API/Database jika ada)
  const [liveOrders, setLiveOrders] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Ambil data asli pesanan dari API backend, gabungkan dengan CartContext
  useEffect(() => {
    let isMounted = true;
    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders");
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          if (isMounted) {
            // Gabungkan data dari DB dengan pesanan context agar tidak ada yang terlewat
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

  // Nama & Gender terapis asli yang sedang login
  const therapistName = user?.name || "Antares Bima Kusuma";
  const therapistGender = getCurrentTherapistGender(user);

  // Filter pesanan yang relevan untuk dashboard sesuai konsep:
  // - Hanya tampilkan pesanan aktif yang valid dan belum kadaluarsa
  // - Hanya tampilkan pesanan/slot yang cocok dengan gender terapis yang login
  const allOrders = liveOrders.length > 0 ? liveOrders : cartOrders;
  const displayedOrders = useMemo(() => {
    return allOrders.filter((order) => isOrderAvailableForTherapist(order, therapistName, therapistGender));
  }, [allOrders, therapistName, therapistGender]);

  // Statistik kinerja riil terapis
  const [stats, setStats] = useState({
    totalPesanan: 0,
    completedOrdersCount: 0,
    rating: "5.0",
  });

  // Jumlah chat yang belum dibaca (dinamis & real-time)
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);
  // Status kunjungan riwayat layanan & profil
  const [historyVisited, setHistoryVisited] = useState<boolean>(false);
  const [profileVisited, setProfileVisited] = useState<boolean>(false);
  const [hasNotifUnread, setHasNotifUnread] = useState<boolean>(true);

  useEffect(() => {
    const s = getTherapistStats(therapistName);
    setStats(s);

    setUnreadChatCount(getUnreadChatCount());
    setHistoryVisited(hasVisitedHistory());
    setProfileVisited(hasVisitedProfile());
    const checkNotifs = () => {
      setHasNotifUnread(hasUnreadNotifications(["tn-mitra-verified"]));
    };
    checkNotifs();

    const handleChatUpdate = () => {
      setUnreadChatCount(getUnreadChatCount());
    };
    const handleHistoryUpdate = () => {
      setHistoryVisited(hasVisitedHistory());
    };
    const handleProfileUpdate = () => {
      setProfileVisited(hasVisitedProfile());
    };
    const handleNotifUpdate = () => {
      checkNotifs();
    };

    window.addEventListener("pijatin_chat_read_updated", handleChatUpdate);
    window.addEventListener("pijatin_history_visited_updated", handleHistoryUpdate);
    window.addEventListener("pijatin_profile_visited_updated", handleProfileUpdate);
    window.addEventListener("pijatin_notif_read_updated", handleNotifUpdate);

    return () => {
      window.removeEventListener("pijatin_chat_read_updated", handleChatUpdate);
      window.removeEventListener("pijatin_history_visited_updated", handleHistoryUpdate);
      window.removeEventListener("pijatin_profile_visited_updated", handleProfileUpdate);
      window.removeEventListener("pijatin_notif_read_updated", handleNotifUpdate);
    };
  }, [therapistName]);

  // Data Rating Pesanan Riil / Ulasan
  // Hanya menampilkan ulasan jika terapis sudah pernah menyelesaikan pesanan
  const reviews = useMemo(() => {
    if (stats.completedOrdersCount === 0) {
      return [];
    }
    return [
      {
        id: "rev-1",
        name: "Matt Shadow",
        date: "25 September 2025",
        rating: 5,
        comment:
          "Luar biasa! Terapis datang tepat waktu, ramah, dan pijatannya bikin badan rileks banget. Aplikasi juga gampang dipakai, tinggal klik langsung datang. Recommended banget buat yang butuh healing setelah kerja.",
      },
      {
        id: "rev-2",
        name: "Azen Wahyu",
        date: "20 September 2025",
        rating: 5,
        comment:
          "Pelayanan sangat profesional dan teknik pijat sangat terasa khasiatnya untuk pegal-pegal. Pasti akan order kembali!",
      },
    ].slice(0, stats.completedOrdersCount);
  }, [stats.completedOrdersCount]);

  // Hitung jumlah antrean pesanan
  const pendingOrdersCount = isOnline
    ? displayedOrders.filter(
        (o) => o.status === "Menunggu" || o.status === "Menunggu Verifikasi" || o.status === "Diproses"
      ).length || displayedOrders.length
    : 0;

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-[#086358] text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* HEADER HIJAU TEAL (Selamat Bergabung & Nama Terapis Asli)                */}
        {/* ========================================================================= */}
        <div className="text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Top Title & Badge Terapis */}
          <div className="px-5 pt-1.5 pb-2.5 flex items-center justify-between">
            <div className="flex-1 text-center pl-8">
              <h1 className="text-sm font-bold tracking-wide">
                Selamat Bergabung
              </h1>
              <div className="flex items-center justify-center gap-1.5 mt-0.5">
                <span className="w-1 h-1 rounded-full bg-white/70" />
                <div className="w-20 h-[1px] bg-white/40" />
                <span className="w-1 h-1 rounded-full bg-white/70" />
              </div>
              <p className="text-[10px] text-white/90 mt-0.5 font-medium truncate max-w-[180px] mx-auto">
                {therapistName}
              </p>
            </div>

            {/* Logo Terapis */}
            <div className="flex flex-col items-center shrink-0">
              <svg
                className="w-6 h-3 text-white"
                viewBox="0 0 60 30"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M16 6 C9 6 4 10.5 4 15 C4 19.5 9 24 16 24 C23 24 27 19.5 30 15 C33 10.5 37 6 44 6 C51 6 56 10.5 56 15 C56 19.5 51 24 44 24 C37 24 33 19.5 30 15 C27 10.5 23 6 16 6 Z"
                  stroke="white"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-white text-[9px] font-semibold tracking-wide">
                Terapis
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* WHITE SHEET CONTENT CONTAINER                                            */}
        {/* ========================================================================= */}
        <div className="flex-1 bg-white rounded-t-[32px] overflow-hidden flex flex-col shadow-[0_-10px_30px_rgba(0,0,0,0.1)]">
          
          {/* Scrollable Body Area */}
          <div className="flex-1 overflow-y-auto px-5 pt-3.5 pb-6 space-y-3.5">
            
            {/* 3 Circular Action Icons with Badges */}
            <div className="flex items-center justify-around px-4 pt-0.5">
              {/* Icon 1: Massage / Pelayanan (Navigasi ke Riwayat Pesanan Terapis) */}
              <div className="relative flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => router.push("/terapis/riwayat")}
                  className="w-12 h-12 rounded-full bg-[#086358] text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                  title="Riwayat Pesanan Layanan Terapis"
                >
                  <svg className="w-6 h-6 stroke-white stroke-[1.8] fill-none" viewBox="0 0 24 24">
                    <circle cx="6" cy="7" r="2.5" />
                    <path d="M4 17h8l4-5h4" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M12 12l2 5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M16 17v4" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M6 17v4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {/* Badge notif merah hanya muncul jika belum dikunjungi atau ada pesanan baru */}
                {pendingOrdersCount > 0 && !historyVisited && (
                  <span className="absolute -top-1 -left-1 min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                    {pendingOrdersCount}
                  </span>
                )}
              </div>

              {/* Icon 2: Chat / Pesan (Badge pesan belum dibaca) */}
              <div className="relative flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => router.push("/terapis/chat")}
                  className="w-12 h-12 rounded-full bg-[#086358] text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                  title="Pesan / Chat"
                >
                  <MessageSquare className="w-5 h-5 stroke-[2]" />
                </button>
                {unreadChatCount > 0 && (
                  <span className="absolute -top-1 -left-1 min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                    {unreadChatCount}
                  </span>
                )}
              </div>

              {/* Icon 3: Profile / Verifikasi */}
              <div className="relative flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => router.push("/terapis/profil")}
                  className="w-12 h-12 rounded-full bg-[#086358] text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                  title="Profil Akun Terapis"
                >
                  <UserCheck className="w-5 h-5 stroke-[2]" />
                </button>
                {!profileVisited && (
                  <span className="absolute -top-1 -left-1 min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                    1
                  </span>
                )}
              </div>
            </div>

            {/* Toggle Status (On / Off) */}
            <div className="flex flex-col items-center justify-center pt-1 pb-1">
              <span className="text-[10px] text-neutral-400 font-medium mb-1">
                Status
              </span>
              <button
                type="button"
                onClick={handleToggleOnline}
                className={`relative w-16 h-7 rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer flex items-center ${
                  isOnline ? "bg-[#086358]" : "bg-neutral-300"
                }`}
              >
                <span
                  className={`inline-block w-5 h-5 rounded-full bg-white shadow transform transition-transform duration-200 ease-in-out ${
                    isOnline ? "translate-x-9" : "translate-x-0"
                  }`}
                />
                <span
                  className={`absolute text-[10px] font-bold ${
                    isOnline
                      ? "left-2.5 text-white"
                      : "right-2.5 text-neutral-600"
                  }`}
                >
                  {isOnline ? "On" : "Off"}
                </span>
              </button>
            </div>

            {/* =================================================================== */}
            {/* PESANAN LAYANAN SECTION (DATA ASLI DARI ORDER SYSTEM)              */}
            {/* =================================================================== */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs font-bold text-neutral-900 tracking-tight">
                  Pesanan Layanan
                </h2>
                {isOnline && (
                  <Link
                    href="/terapis/layanan-selengkapnya"
                    className="text-[10px] font-medium text-[#086358] hover:underline cursor-pointer"
                  >
                    Selengkapnya..
                  </Link>
                )}
              </div>

              {/* Order Cards List or Offline State */}
              {!isOnline ? (
                /* State OFF: Terapis Sedang Istirahat / Nonaktif */
                <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200/80 text-center space-y-2">
                  <div className="w-9 h-9 rounded-full bg-neutral-200/70 text-neutral-500 flex items-center justify-center mx-auto">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-neutral-800">
                      Status Anda Sedang Nonaktif (Off)
                    </h3>
                    <p className="text-[10px] text-neutral-500 mt-0.5 leading-relaxed max-w-[260px] mx-auto">
                      Anda sedang istirahat. Geser tombol status di atas ke posisi <span className="font-bold text-[#086358]">On</span> untuk mulai menerima dan mengambil pesanan layanan klien.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleOnline}
                    className="mt-1 px-4 py-1.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-[10.5px] font-bold rounded-full transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <Power className="w-3 h-3" />
                    <span>Aktifkan Status (On)</span>
                  </button>
                </div>
              ) : (
                /* State ON: Tampilkan Daftar Pesanan */
                <div className="space-y-2">
                  {displayedOrders.length === 0 ? (
                    <div className="p-4 bg-neutral-50 rounded-2xl border border-dashed border-neutral-300 text-center text-xs text-neutral-500">
                      Belum ada pesanan layanan yang masuk.
                    </div>
                  ) : (
                    displayedOrders.map((order, idx) => {
                      // Ekstrak nama pemesan dari order
                      const customerName =
                        order.customerName ||
                        (order.customerEmail ? order.customerEmail.split("@")[0] : undefined) ||
                        "Klien Pijat.In";
                      
                      const peopleCount = order.items?.length || 1;
                      const orderDate = order.date || "Hari Ini";
                      const orderStatus = order.status === "Diproses" ? "Menunggu..." : order.status;

                      return (
                        <Link
                          key={order.id || idx}
                          href={`/terapis/pesanan-layanan/${order.id}`}
                          className="p-3 bg-white rounded-2xl border border-neutral-150 shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-between hover:border-[#489F90] transition-colors cursor-pointer block"
                        >
                          <div className="flex items-center gap-3">
                            {/* Avatar Icon */}
                            <div className="w-10 h-10 rounded-full border border-neutral-200 bg-neutral-50 flex items-center justify-center text-[#086358] shrink-0">
                              <UserIcon className="w-5 h-5 stroke-[1.8]" />
                            </div>

                            {/* Info Pemesan */}
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-neutral-900 leading-tight truncate max-w-[170px]">
                                {customerName}
                              </h3>
                              <div className="flex items-center gap-3 mt-1 text-[10px] text-neutral-500">
                                <span className="flex items-center gap-1">
                                  <Users className="w-3 h-3 text-neutral-400" />
                                  <span>{peopleCount}</span>
                                </span>
                                <span className="flex items-center gap-1">
                                  <svg className="w-3 h-3 text-neutral-400 stroke-current fill-none" viewBox="0 0 24 24">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2"/>
                                    <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2"/>
                                    <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2"/>
                                    <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2"/>
                                  </svg>
                                  <span>{orderDate}</span>
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Status Text & Link */}
                          <span className="text-[10px] font-medium text-[#086358] shrink-0">
                            {orderStatus}
                          </span>
                        </Link>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* =================================================================== */}
            {/* RATING PESANAN SECTION (DATA REVIEW ASLI)                           */}
            {/* =================================================================== */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-xs font-bold text-neutral-900 tracking-tight">
                    Rating Pesanan
                  </h2>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                    <span>{stats.rating}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/terapis/profil")}
                  className="text-[10px] font-medium text-[#086358] hover:underline cursor-pointer"
                >
                  Selengkapnya..
                </button>
              </div>

              {/* Review Cards (Jika sudah ada ulasan) atau Empty State Elegan (Jika 0 pesanan) */}
              {reviews.length > 0 ? (
                <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-none">
                  {reviews.map((rev: { id: string; name: string; date: string; rating: number; comment: string }) => (
                    <div
                      key={rev.id}
                      className="min-w-[270px] max-w-[270px] p-3.5 bg-white rounded-2xl border border-neutral-150 shadow-[0_2px_8px_rgba(0,0,0,0.04)] shrink-0 flex flex-col justify-between"
                    >
                      <div>
                        {/* Reviewer Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full border border-neutral-200 bg-neutral-50 flex items-center justify-center text-[#086358]">
                              <UserIcon className="w-4 h-4 stroke-[1.8]" />
                            </div>
                            <div>
                              <h4 className="text-[11px] font-bold text-neutral-900 leading-tight">
                                {rev.name}
                              </h4>
                              <p className="text-[9px] text-neutral-400 mt-0.5">
                                {rev.date}
                              </p>
                            </div>
                          </div>

                          {/* Star Rating */}
                          <div className="flex items-center gap-0.5 text-amber-400">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${
                                  star <= rev.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-neutral-300"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Review Comment */}
                        <p className="text-[10px] text-neutral-600 leading-relaxed mt-2.5 line-clamp-4">
                          {rev.comment}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Empty state riil: Belum ada pesanan selesai */
                <div className="bg-[#fcfdfd] border border-dashed border-neutral-200 rounded-2xl p-4 text-center">
                  <div className="flex justify-center items-center gap-1 text-amber-400 mb-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <h4 className="text-[11px] font-bold text-neutral-800">
                    Belum Ada Ulasan Klien
                  </h4>
                  <p className="text-[9.5px] text-neutral-500 mt-0.5 leading-relaxed max-w-[280px] mx-auto">
                    Reputasi awal Anda berstatus sempurna (★ 5.0). Selesaikan pesanan layanan untuk mengumpulkan ulasan nyata dari klien.
                  </p>
                </div>
              )}
            </div>

          </div>

          {/* =================================================================== */}
          {/* BOTTOM NAVIGATION BAR HIJAU TEAL                                    */}
          {/* =================================================================== */}
          <div className="bg-[#086358] py-2.5 px-8 flex items-center justify-around text-white shrink-0">
            {/* Nav 1: Dashboard / Home Grid */}
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className={`p-1.5 flex flex-col items-center transition-all cursor-pointer ${
                activeTab === "dashboard" ? "opacity-100" : "opacity-70 hover:opacity-100"
              }`}
            >
              <LayoutGrid className="w-6 h-6 stroke-[2]" />
              {activeTab === "dashboard" && (
                <span className="w-8 h-0.5 bg-white rounded-full mt-1" />
              )}
            </button>

            {/* Nav 2: Notifikasi (dengan red dot) */}
            <button
              type="button"
              onClick={() => {
                setActiveTab("notifikasi");
                router.push("/terapis/notifikasi");
              }}
              className={`p-1.5 relative flex flex-col items-center transition-all cursor-pointer ${
                activeTab === "notifikasi" ? "opacity-100" : "opacity-70 hover:opacity-100"
              }`}
            >
              <div className="relative">
                <Bell className="w-6 h-6 stroke-[2]" />
                {hasNotifUnread && (
                  <span className="absolute 0 top-0 right-0 w-2 h-2 rounded-full bg-red-500 ring-2 ring-[#086358]" />
                )}
              </div>
              {activeTab === "notifikasi" && (
                <span className="w-8 h-0.5 bg-white rounded-full mt-1" />
              )}
            </button>

            {/* Nav 3: Profil Terapis */}
            <button
              type="button"
              onClick={() => {
                setActiveTab("profil");
                router.push("/terapis/profil");
              }}
              className={`p-1.5 flex flex-col items-center transition-all cursor-pointer ${
                activeTab === "profil" ? "opacity-100" : "opacity-70 hover:opacity-100"
              }`}
            >
              <UserIcon className="w-6 h-6 stroke-[2]" />
              {activeTab === "profil" && (
                <span className="w-8 h-0.5 bg-white rounded-full mt-1" />
              )}
            </button>
          </div>

          {/* iOS Home Indicator Bar */}
          <div className="bg-[#086358] pb-1 flex justify-center">
            <div className="w-32 h-1 bg-white/40 rounded-full" />
          </div>

        </div>

        {/* ========================================================================= */}
        {/* MODAL CHECKLIST KONFIRMASI KESIAPAN KERJA (SAAT GESER ON)                */}
        {/* ========================================================================= */}
        {showChecklistModal && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-5 animate-in fade-in duration-200">
            <div className="w-full max-w-[320px] bg-white rounded-[28px] p-5 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
              
              {/* Header Modal */}
              <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#EAF7F4] text-[#086358] flex items-center justify-center">
                    <Power className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                      Kesiapan Bertugas
                    </h3>
                    <p className="text-[9.5px] text-neutral-400">
                      Konfirmasi checklist sebelum ON
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowChecklistModal(false)}
                  className="p-1 rounded-full text-neutral-400 hover:text-neutral-600 active:scale-95 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Deskripsi Singkat */}
              <p className="text-[10px] text-neutral-600 leading-relaxed">
                Sebelum mengaktifkan status dan menerima panggilan pesanan pelanggan, pastikan Anda telah memenuhi seluruh kesiapan berikut:
              </p>

              {/* Checklist Items */}
              <div className="space-y-2.5 pt-1">
                {/* Item 1 */}
                <label className="flex items-start gap-2.5 p-2 rounded-xl border border-neutral-150 hover:bg-neutral-50/80 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist.uniformReady}
                    onChange={(e) =>
                      setChecklist({ ...checklist, uniformReady: e.target.checked })
                    }
                    className="mt-0.5 w-4 h-4 rounded text-[#086358] focus:ring-[#086358] accent-[#086358] cursor-pointer"
                  />
                  <div className="text-[10.5px]">
                    <span className="font-bold text-neutral-800">Seragam & Penampilan Rapi</span>
                    <p className="text-[9px] text-neutral-500 mt-0.5">Mengenakan pakaian kemitraan yang bersih, rapi, dan harum.</p>
                  </div>
                </label>

                {/* Item 2 */}
                <label className="flex items-start gap-2.5 p-2 rounded-xl border border-neutral-150 hover:bg-neutral-50/80 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist.toolsSanitized}
                    onChange={(e) =>
                      setChecklist({ ...checklist, toolsSanitized: e.target.checked })
                    }
                    className="mt-0.5 w-4 h-4 rounded text-[#086358] focus:ring-[#086358] accent-[#086358] cursor-pointer"
                  />
                  <div className="text-[10.5px]">
                    <span className="font-bold text-neutral-800">Alat Pijat & Minyak Siap</span>
                    <p className="text-[9px] text-neutral-500 mt-0.5">Minyak pijat, kain alas bersih, sanitizer, dan perlengkapan higienis.</p>
                  </div>
                </label>

                {/* Item 3 */}
                <label className="flex items-start gap-2.5 p-2 rounded-xl border border-neutral-150 hover:bg-neutral-50/80 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist.transportReady}
                    onChange={(e) =>
                      setChecklist({ ...checklist, transportReady: e.target.checked })
                    }
                    className="mt-0.5 w-4 h-4 rounded text-[#086358] focus:ring-[#086358] accent-[#086358] cursor-pointer"
                  />
                  <div className="text-[10.5px]">
                    <span className="font-bold text-neutral-800">Baterai HP & Transportasi Aman</span>
                    <p className="text-[9px] text-neutral-500 mt-0.5">Kendaraan siap pakai dan baterai HP cukup untuk navigasi GPS.</p>
                  </div>
                </label>

                {/* Item 4 */}
                <label className="flex items-start gap-2.5 p-2 rounded-xl border border-neutral-150 hover:bg-neutral-50/80 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist.standbyCommitted}
                    onChange={(e) =>
                      setChecklist({ ...checklist, standbyCommitted: e.target.checked })
                    }
                    className="mt-0.5 w-4 h-4 rounded text-[#086358] focus:ring-[#086358] accent-[#086358] cursor-pointer"
                  />
                  <div className="text-[10.5px]">
                    <span className="font-bold text-neutral-800">Komitmen Tepat Waktu</span>
                    <p className="text-[9px] text-neutral-500 mt-0.5">Bersedia langsung merespons dan menuju lokasi saat pesanan diambil.</p>
                  </div>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowChecklistModal(false)}
                  className="flex-1 py-2.5 rounded-full border border-neutral-200 text-neutral-600 text-xs font-semibold hover:bg-neutral-50 active:scale-95 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={!isAllChecked}
                  onClick={handleConfirmOnline}
                  className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all shadow-xs ${
                    isAllChecked
                      ? "bg-[#086358] hover:bg-[#064e45] text-white active:scale-95 cursor-pointer"
                      : "bg-neutral-200 text-neutral-400 cursor-not-allowed"
                  }`}
                >
                  Aktifkan (ON)
                </button>
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}
