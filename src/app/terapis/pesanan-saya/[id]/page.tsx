"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { appendAutoTherapistMessage } from "@/lib/therapistChatStore";
import {
  ChevronLeft,
  MapPin,
  Check,
  Play,
  Pause,
  MessageSquare,
  AlertTriangle,
  Navigation,
  Loader2
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import InAppMapCard from "@/components/InAppMapCard";
import { useCart, OrderItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { markOrderCompleted, mapOrderToTherapistCards } from "@/lib/therapistOrderStore";
import { addOrderEarningsToWallet } from "@/lib/therapistWalletStore";

function PesananSayaContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { allOrders, orders } = useCart();
  const { user } = useAuth();

  const orderId = (params?.id as string) || "";
  const itemId = searchParams.get("item") || "item-1";
  const therapistName = user?.name || "Antares Bima Kusuma";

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

  // Cek apakah pesanan ini atau slot ini statusnya sudah selesai
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("pijatin_therapist_orders_meta");
        if (stored) {
          const parsed = JSON.parse(stored);
          const meta = parsed[orderId];
          if (meta) {
            const isSlot2 = itemId === "item-2" || meta.therapist2 === therapistName;
            const isSlot1 = itemId === "item-1" || meta.therapist1 === therapistName;

            if (meta.totalTherapistsNeeded === 2) {
              if (isSlot2 && meta.statusTherapist2 === "Selesai") {
                router.replace(`/terapis/riwayat/${orderId}`);
              } else if (isSlot1 && meta.statusTherapist1 === "Selesai") {
                router.replace(`/terapis/riwayat/${orderId}`);
              }
            } else if (meta.status === "Selesai") {
              router.replace(`/terapis/riwayat/${orderId}`);
            }
          }
        }
      } catch (e) {
        // ignore
      }
    }
  }, [orderId, itemId, therapistName, router]);

  // Modal State
  const [showMapModal, setShowMapModal] = useState(false);
  const [showFinishedModal, setShowFinishedModal] = useState(false);
  const [showReadyConfirmModal, setShowReadyConfirmModal] = useState(false);
  const [hasArrived, setHasArrived] = useState(false);

  // Status Validasi Lokasi (Apakah terapis sudah berada di lokasi klien)
  const [isLocationVerified, setIsLocationVerified] = useState<boolean>(false);
  const [isCheckingLocation, setIsCheckingLocation] = useState<boolean>(false);
  const [showLocationWarningModal, setShowLocationWarningModal] = useState<boolean>(false);
  const [locationWarningReason, setLocationWarningReason] = useState<string>("");

  // Data pesanan riil dari context/API
  const orderDetail = useMemo(() => {
    if (matchedOrder) {
      const cards = mapOrderToTherapistCards(matchedOrder);
      const selected = cards.find((c) => c.id === itemId) || cards[0];
      if (selected) return selected;
    }
    return {
      id: itemId,
      customerName: "Klien Pijat.In",
      orderId: orderId,
      status: "Diproses",
      statusBadge: "Diproses",
      gender: "female" as const,
      serviceTitle: "Layanan Pijat",
      serviceDuration: "60 Menit",
      servicePrice: "Rp100.000",
      addons: [],
      executionDate: "Hari Ini",
      executionTime: "09.00 - Selesai",
      totalMinutes: 60,
      totalDuration: "60 Menit",
      totalPriceNum: 100000,
      totalPrice: "Rp100.000",
      waktuPesanan: "Hari Ini",
      waktuPelaksanaan: "Hari Ini",
      metodePembayaran: "Transfer",
      namaBank: "BCA",
      alamat: "Alamat belum tersedia",
    };
  }, [matchedOrder, itemId, orderId]);

  // Timer State sesuai durasi pesanan asli
  const initialSeconds = (orderDetail.totalMinutes || 60) * 60;
  const [secondsRemaining, setSecondsRemaining] = useState<number>(initialSeconds);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  useEffect(() => {
    if (!hasStarted) {
      setSecondsRemaining((orderDetail.totalMinutes || 60) * 60);
    }
  }, [orderDetail.totalMinutes, hasStarted]);

  // Timer Countdown Effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (secondsRemaining === 0) {
      setIsTimerRunning(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, secondsRemaining]);

  // Format Timer Display: JJ:MM:DD (misal 00:00:00 atau 01:20:00 tanpa 2 digit terakhir)
  const formattedTimer = useMemo(() => {
    if (!hasStarted) {
      return "00:00:00";
    }
    const hrs = Math.floor(secondsRemaining / 3600);
    const mins = Math.floor((secondsRemaining % 3600) / 60);
    const secs = secondsRemaining % 60;

    const pad = (n: number) => String(n).padStart(2, "0");
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }, [hasStarted, secondsRemaining]);

  // Fungsi Verifikasi Lokasi Terapis via GPS Geolocation
  const verifyLocationAndStartTimer = () => {
    // Jika sudah diverifikasi sebelumnya, langsung jalankan timer
    if (isLocationVerified) {
      if (!hasStarted) {
        setHasStarted(true);
        setIsTimerRunning(true);
      } else {
        setIsTimerRunning((prev) => !prev);
      }
      return;
    }

    // Periksa ketersediaan Geolocation pada browser/perangkat
    if (typeof window === "undefined" || !navigator.geolocation) {
      // Jika browser tidak mendukung GPS, tampilkan dialog konfirmasi
      setLocationWarningReason("Perangkat Anda tidak mendukung pendeteksian GPS otomatis. Pastikan Anda sudah berada di alamat klien.");
      setShowLocationWarningModal(true);
      return;
    }

    setIsCheckingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsCheckingLocation(false);
        // GPS berhasil didapatkan
        // Target lokasi simulasi klien (Area Yogyakarta / Sleman / Minggir / Bantul)
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;

        // Cek apakah alamat pesanan spesifik menyebut Minggir / Sleman
        const isMinggirArea = (orderDetail.alamat || "").toLowerCase().includes("minggir");
        const clientLat = isMinggirArea ? -7.7335 : -7.8285;
        const clientLng = isMinggirArea ? 110.2642 : 110.4072;

        const R = 6371e3; // meter
        const φ1 = (userLat * Math.PI) / 180;
        const φ2 = (clientLat * Math.PI) / 180;
        const Δφ = ((clientLat - userLat) * Math.PI) / 180;
        const Δλ = ((clientLng - userLng) * Math.PI) / 180;

        const a =
          Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
          Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distanceMeters = Math.round(R * c);

        // Jika jarak dalam toleransi wilayah lokal Yogyakarta (< 25 km untuk mode demo/dev), izinkan verifikasi
        if (distanceMeters > 30000 && !isLocationVerified) {
          setLocationWarningReason(
            `Posisi GPS Anda terdeteksi sekitar ${(distanceMeters / 1000).toFixed(1)} km dari titik klien (${orderDetail.alamat}). Pastikan Anda berada di area klien untuk memulai layanan.`
          );
          setShowLocationWarningModal(true);
        } else {
          // Lokasi sesuai
          setIsLocationVerified(true);
          setHasStarted(true);
          setIsTimerRunning(true);

          // Pemicu Notifikasi Dua Arah: Terapis Sudah Sampai di Lokasi Klien
          try {
            import("@/lib/notificationStore").then(({ pushNotificationEvent }) => {
              // Notifikasi untuk Customer: Terapis sudah tiba
              pushNotificationEvent({
                orderId: orderId,
                title: "Terapis Sudah Sampai di Lokasi!",
                message: `Terapis ${therapistName} telah sampai di titik lokasi Anda dan bersiap memulai sesi pijat. Silakan sambut terapis Anda.`,
                type: "terapis_tiba",
                target: "customer",
              });

              // Notifikasi untuk Terapis: Kedatangan diverifikasi
              pushNotificationEvent({
                orderId: orderId,
                title: "Lokasi Klien Terverifikasi",
                message: `Verifikasi lokasi GPS berhasil. Anda telah tiba di kediaman ${orderDetail.customerName} dan timer sesi pijat telah aktif berjalan.`,
                type: "terapis_tiba",
                target: "therapist",
              });
            });
          } catch (e) {
            console.error(e);
          }
        }
      },
      (error) => {
        setIsCheckingLocation(false);
        // Error izin GPS atau GPS tidak aktif
        let msg = "Akses lokasi (GPS) diperlukan untuk memverifikasi kedatangan Anda di lokasi klien.";
        if (error.code === error.PERMISSION_DENIED) {
          msg = "Izin akses lokasi belum diaktifkan pada browser/HP. Aktifkan GPS untuk melanjutkan verifikasi.";
        }
        setLocationWarningReason(msg);
        setShowLocationWarningModal(true);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Konfirmasi Sudah Sampai di Tujuan -> Kirim notif ke customer & buka tombol Mulai
  const handleArrivedAtDestination = () => {
    const totalSlots = matchedOrder?.items
      ? matchedOrder.items.reduce((acc: number, it: any) => acc + (it.qty || 1), 0)
      : 1;
    const chatId = totalSlots > 1 ? `${orderId}__${itemId}` : orderId;
    appendAutoTherapistMessage(
      chatId,
      therapistName,
      `Halo kak ${orderDetail.customerName}, saya ${therapistName} sudah tiba di lokasi tujuan. Mohon untuk segera mempersiapkan tempat agar layanan dapat segera dimulai.`
    );
    setHasArrived(true);
    try {
      import("@/lib/notificationStore").then(({ pushNotificationEvent }) => {
        pushNotificationEvent({
          orderId: orderId,
          title: "Terapis Sudah Sampai di Lokasi!",
          message: `Mitra terapis ${therapistName} telah sampai di lokasi tujuan Anda (${orderDetail.alamat}). Silakan sambut terapis Anda sebelum sesi pijat dimulai.`,
          type: "terapis_tiba",
          target: "customer",
        });

        pushNotificationEvent({
          orderId: orderId,
          title: "Kedatangan Dikonfirmasi",
          message: `Anda telah mengonfirmasi tiba di lokasi ${orderDetail.customerName}. Tombol Mulai pada timer sekarang sudah terbuka.`,
          type: "terapis_tiba",
          target: "therapist",
        });
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle Start / Pause
  const handleToggleTimer = () => {
    if (!hasArrived) return;
    if (!hasStarted) {
      setShowReadyConfirmModal(true);
    } else {
      setIsTimerRunning((prev) => !prev);
    }
  };

  // Klik Selesai
  const handleSelesai = () => {
    markOrderCompleted(orderId, therapistName, itemId);
    // Sinkronkan status Selesai ke database MySQL via API
    fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: orderId,
        status: "Selesai",
      }),
    }).catch(() => {});
    // Masukkan uang hasil layanan ke Dompet Terapis secara real-time
    addOrderEarningsToWallet(orderId, orderDetail.serviceTitle || "Layanan Pijat", orderDetail.totalPriceNum || 100000);

    // Pemicu Notifikasi Dua Arah: Pesanan Selesai & Bagi Hasil Masuk
    try {
      import("@/lib/notificationStore").then(({ pushNotificationEvent }) => {
        // Notifikasi untuk Customer: Selamat pesanan selesai & ajakan rating terapis
        pushNotificationEvent({
          orderId: orderId,
          title: "Selamat! Pesanan Anda Selesai",
          message: `Selamat! Sesi pijat oleh mitra ${therapistName} (${orderDetail.serviceTitle}) telah selesai. Ketuk notifikasi ini untuk memberikan rating & ulasan untuk terapis Anda!`,
          type: "selesai",
          target: "customer",
        });

        // Notifikasi untuk Terapis: Layanan selesai & saldo bertambah
        pushNotificationEvent({
          orderId: orderId,
          title: "Pesanan Selesai & Saldo Masuk",
          message: `Layanan untuk ${orderDetail.customerName} telah sukses diselesaikan. Saldo hasil layanan ${orderDetail.totalPrice} langsung ditambahkan ke dompet Anda.`,
          type: "selesai",
          target: "therapist",
        });
      });
    } catch (e) {
      console.error(e);
    }

    setIsTimerRunning(false);
    setShowFinishedModal(true);
  };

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
        {/* TOP BREADCRUMB NAVIGATION: < Pesanan Saya > Detail                        */}
        {/* ========================================================================= */}
        <div className="px-5 pt-3.5 pb-2.5 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => router.push(`/terapis/pesanan-layanan/${orderId}/ambil`)}
              className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>
            <div className="flex items-center gap-1 text-[11px] overflow-hidden whitespace-nowrap">
              <button
                onClick={() => router.push("/terapis/dashboard")}
                className="font-bold text-neutral-800 hover:text-[#086358] cursor-pointer"
              >
                Pesanan Saya
              </button>
              <span className="text-neutral-400 font-bold">&gt;</span>
              <span className="font-bold text-[#086358]">Detail</span>
            </div>
          </div>

          {/* Opsi Batalkan / Ganti Terapis */}
          <button
            type="button"
            onClick={() => router.push(`/terapis/pesanan-saya/${orderId}/pembatalan`)}
            className="text-[10px] font-bold text-red-500 hover:text-red-600 transition-colors cursor-pointer"
          >
            Batalkan
          </button>
        </div>

        {/* ========================================================================= */}
        {/* SCROLLABLE MAIN CONTENT                                                   */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-4 pt-1.5 pb-6 space-y-3.5 scrollbar-none">

          {/* BANNER NAMA TERAPIS */}
          <div className="bg-[#0b5f56] rounded-2xl px-4 py-3 flex items-center justify-between text-white shadow-xs">
            <span className="text-xs font-bold tracking-tight">
              {therapistName}
            </span>
            <span className="text-xs font-bold tracking-tight">
              Terapis
            </span>
          </div>

          {/* CARD DETAIL PESANAN */}
          <div className="bg-[#f6f7f8] rounded-[24px] px-4 py-4 space-y-2.5 shadow-none">
            {/* Header: Nama & ID Pesanan vs Status Selesai */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[12px] font-bold text-neutral-900 leading-tight">
                  {orderDetail.customerName}
                </h2>
                <p className="text-[9px] font-bold text-neutral-800 mt-0.5 tracking-tight">
                  ID Pesanan {orderDetail.orderId}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => router.push("/terapis/chat/chat-1")}
                  className="p-1 rounded-full bg-[#0b5f56]/10 text-[#0b5f56] hover:bg-[#0b5f56]/20 transition-all cursor-pointer"
                  title="Chat Customer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
                <span className="text-[8.5px] font-semibold tracking-tight text-[#7ea9cb]">
                  {orderDetail.statusBadge}
                </span>
              </div>
            </div>

            {/* Badge Gender: Pink (Perempuan) / Biru (Laki-laki) */}
            <div className="pt-0.5">
              {orderDetail.gender === "male" ? (
                <div className="w-6 h-6 rounded-[7px] bg-[#f0f7fe] border border-[#b2d7f8] flex items-center justify-center text-[#2185d0]">
                  <svg className="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2.5">
                    <circle cx="10" cy="14" r="4.5" />
                    <line x1="13.2" y1="10.8" x2="18.5" y2="5.5" />
                    <line x1="14" y1="5.5" x2="18.5" y2="5.5" />
                    <line x1="18.5" y1="5.5" x2="18.5" y2="10" />
                  </svg>
                </div>
              ) : (
                <div className="w-6 h-6 rounded-[7px] bg-[#fdf2f5] border border-[#f5b8cb] flex items-center justify-center text-[#e93e8c]">
                  <svg className="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2.5">
                    <circle cx="12" cy="8.5" r="4.5" />
                    <line x1="12" y1="13" x2="12" y2="20.5" />
                    <line x1="8.5" y1="17" x2="15.5" y2="17" />
                  </svg>
                </div>
              )}
            </div>

            {/* Layanan Utama & Harga */}
            <div className="flex items-baseline justify-between text-[11px] pt-1">
              <div className="text-neutral-800">
                <span className="font-bold">{orderDetail.serviceTitle}</span>{" "}
                <span className="text-neutral-700 font-normal">
                  ({orderDetail.serviceDuration})
                </span>
              </div>
              <span className="font-bold text-neutral-800 text-[11px]">
                {orderDetail.servicePrice}
              </span>
            </div>

            {/* Layanan Tambahan + Durasi */}
            {orderDetail.addons && orderDetail.addons.length > 0 && (
              <div className="space-y-1">
                <p className="text-[9px] text-neutral-500 font-normal">
                  Layanan Tambahan + Durasi
                </p>
                {orderDetail.addons.map((add, idx) => (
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
                {orderDetail.executionDate} | {orderDetail.executionTime} | {orderDetail.totalDuration}
              </p>
            </div>

            {/* Total Harga */}
            <div className="text-right -mt-0.5">
              <p className="text-[8.5px] text-neutral-500 font-normal">Total</p>
              <p className="text-[13px] font-black text-neutral-900 leading-tight tracking-tight">
                {orderDetail.totalPrice}
              </p>
            </div>
          </div>

          {/* CARD INFO PESANAN */}
          <div className="bg-[#f6f7f8] rounded-[24px] px-4 py-3.5 space-y-2">
            <h3 className="text-xs font-bold text-neutral-900 leading-tight">
              Info Pesanan
            </h3>

            <div className="flex items-center justify-between text-[10px]">
              <span className="text-neutral-600">Waktu pesanan</span>
              <span className="font-bold text-neutral-900">{orderDetail.waktuPesanan}</span>
            </div>

            <div className="flex items-center justify-between text-[10px]">
              <span className="text-neutral-600">Waktu Pelaksanaan</span>
              <span className="font-bold text-neutral-900">{orderDetail.waktuPelaksanaan}</span>
            </div>

            <div className="pt-1 border-t border-neutral-200/60 space-y-0.5">
              <p className="text-[9px] text-neutral-500">Metode Pembayaran</p>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-600">Nama Bank</span>
                <span className="font-bold text-neutral-900">{orderDetail.namaBank}</span>
              </div>
            </div>
          </div>

          {/* CARD LOKASI */}
          <div className="bg-[#f6f7f8] rounded-[24px] px-4 py-3.5 space-y-2.5">
            <h3 className="text-xs font-bold text-neutral-900 leading-tight">
              Lokasi
            </h3>

            <div>
              <button
                type="button"
                onClick={() => setShowMapModal(true)}
                className="h-7 px-3.5 bg-[#0b5f56] hover:bg-[#084e46] active:scale-95 text-white rounded-full text-[10px] font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <MapPin className="w-3.5 h-3.5 fill-white stroke-[#0b5f56]" />
                <span>Lokasi Pijatin</span>
              </button>
            </div>

            <div>
              <p className="text-[9px] text-neutral-500 font-normal">Alamat</p>
              <p className="text-[10px] text-neutral-800 font-medium leading-relaxed mt-0.5">
                {orderDetail.alamat}
              </p>
            </div>

            {/* Peta OpenStreetMap In-App Titik Lokasi Klien */}
            <InAppMapCard alamat={orderDetail.alamat} />
          </div>

          {/* ========================================================================= */}
          {/* CARD TIMER (00:00:00:00 / 01:20:00:00) SESUAI MOCKUP                    */}
          {/* ========================================================================= */}
          <div className="bg-[#f6f7f8] rounded-[24px] px-4 py-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                Timer
              </h3>
              <span className="text-[9px] font-medium text-neutral-500">
                25 Agustus 2025
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              {/* Display Waktu Digit */}
              <div className="text-[20px] font-black tracking-tight text-neutral-900 font-mono">
                {formattedTimer}
              </div>

              {/* Tombol Mulai / Icon Play Pause Hijau Sesuai Mockup */}
              {!hasStarted ? (
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  disabled={!hasArrived || isCheckingLocation}
                  className={`h-8 px-4 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 shadow-xs ${
                    !hasArrived
                      ? "bg-neutral-300 text-neutral-500 cursor-not-allowed"
                      : "bg-[#0b5f56] hover:bg-[#084e46] text-white cursor-pointer active:scale-95 disabled:opacity-70"
                  }`}
                >
                  {isCheckingLocation ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Cek GPS...</span>
                    </>
                  ) : (
                    <span>Mulai</span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className="h-8 px-5 bg-[#0b5f56] hover:bg-[#084e46] text-white text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center active:scale-95 shadow-xs"
                  aria-label={isTimerRunning ? "Pause Timer" : "Resume Timer"}
                >
                  {isTimerRunning ? (
                    <Pause className="w-4 h-4 fill-white stroke-[#0b5f56]" />
                  ) : (
                    <Play className="w-4 h-4 fill-white stroke-[#0b5f56]" />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* TOMBOL SUDAH SAMPAI DI TUJUAN / SELESAI */}
          <div className="pt-2 pb-2">
            {!hasArrived ? (
              <button
                type="button"
                onClick={handleArrivedAtDestination}
                className="w-full h-11 rounded-2xl text-xs font-bold flex items-center justify-center transition-all cursor-pointer shadow-sm bg-[#0b5f56] hover:bg-[#084e46] text-white active:scale-[0.99]"
              >
                Sudah Sampai di Tujuan
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSelesai}
                disabled={!hasStarted}
                className={`w-full h-11 rounded-2xl text-xs font-bold flex items-center justify-center transition-all shadow-sm ${
                  hasStarted
                    ? "bg-[#0b5f56] hover:bg-[#084e46] text-white cursor-pointer active:scale-[0.99]"
                    : "bg-neutral-300 text-neutral-500 cursor-not-allowed"
                }`}
              >
                Selesai
              </button>
            )}
          </div>
        </div>

        {/* MODAL BOTTOM SHEET LOKASI */}
        {showMapModal && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex flex-col justify-end animate-in fade-in duration-200">
            <div className="w-full bg-white rounded-t-[28px] p-5 pb-7 space-y-4 shadow-2xl animate-in slide-in-from-bottom duration-300">
              <div className="relative flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setShowMapModal(false)}
                  className="absolute left-0 p-1 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
                  aria-label="Kembali"
                >
                  <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                </button>
                <h4 className="text-xs font-bold text-neutral-900 tracking-tight">
                  Pilih Tindakan
                </h4>
              </div>

              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const query = orderDetail.alamat.toLowerCase().includes("minggir")
                      ? "-7.7335,110.2642"
                      : encodeURIComponent(`${orderDetail.alamat}, Sleman, D.I Yogyakarta`);
                    window.open(`https://maps.apple.com/?q=${query}`, "_blank");
                    setShowMapModal(false);
                  }}
                  className="w-full h-11 rounded-2xl bg-[#0b5f56] hover:bg-[#084e46] active:scale-[0.99] text-white text-xs font-bold flex items-center px-4 gap-2.5 transition-all cursor-pointer shadow-xs"
                >
                  <MapPin className="w-4 h-4 fill-white stroke-[#0b5f56] shrink-0" />
                  <span>Buka Peta</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    // Jika alamat mengandung Minggir, buka langsung titik koordinat presisi Minggir Sleman Yogyakarta agar tidak nyasar ke Jakarta
                    const url = orderDetail.alamat.toLowerCase().includes("minggir")
                      ? `https://www.google.com/maps/search/?api=1&query=-7.733569,110.264435`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(orderDetail.alamat + ", Daerah Istimewa Yogyakarta")}`;
                    window.open(url, "_blank");
                    setShowMapModal(false);
                  }}
                  className="w-full h-11 rounded-2xl bg-[#0b5f56] hover:bg-[#084e46] active:scale-[0.99] text-white text-xs font-bold flex items-center px-4 gap-2.5 transition-all cursor-pointer shadow-xs"
                >
                  <MapPin className="w-4 h-4 fill-white stroke-[#0b5f56] shrink-0" />
                  <span>Buka di Google Maps</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL SELESAI */}
        {showFinishedModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-[28px] p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="w-14 h-14 rounded-full bg-[#0b5f56] text-white flex items-center justify-center mx-auto shadow-sm">
                <Check className="w-7 h-7 stroke-[3.5]" />
              </div>

              <p className="text-xs font-bold text-neutral-800 leading-relaxed px-1">
                Layanan telah selesai dilaksanakan. Terima kasih atas kerja keras Anda!
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => router.push(`/terapis/riwayat/${orderId}`)}
                  className="w-full h-9 rounded-full bg-[#0b5f56] hover:bg-[#084e46] text-white text-xs font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
                >
                  Lihat Detail Pesanan Selesai
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL PERINGATAN LOKASI BELUM SESUAI */}
        {showLocationWarningModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[290px] bg-white rounded-[28px] p-5 text-center space-y-3.5 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
                <AlertTriangle className="w-6 h-6 stroke-[2.5]" />
              </div>

              <div>
                <h3 className="text-xs font-bold text-neutral-900">
                  Lokasi Belum Sesuai
                </h3>
                <p className="text-[10.5px] text-neutral-600 leading-relaxed mt-1.5 px-1">
                  {locationWarningReason}
                </p>
              </div>

              <div className="pt-1 space-y-2">
                {/* Opsi Buka Peta untuk Menuju Lokasi */}
                <button
                  type="button"
                  onClick={() => {
                    setShowLocationWarningModal(false);
                    const encoded = encodeURIComponent(orderDetail.alamat);
                    window.open(`https://www.google.com/maps/search/?api=1&query=${encoded}`, "_blank");
                  }}
                  className="w-full h-9 rounded-full bg-[#0b5f56] hover:bg-[#084e46] text-white text-[11px] font-bold active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Buka Rute di Google Maps</span>
                </button>

                {/* Tombol Konfirmasi Manual (Bypass jika terapis sudah benar-benar di depan rumah klien) */}
                <button
                  type="button"
                  onClick={() => {
                    setIsLocationVerified(true);
                    setShowLocationWarningModal(false);
                    setHasStarted(true);
                    setIsTimerRunning(true);
                  }}
                  className="w-full h-9 rounded-full border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-[10.5px] font-bold active:scale-95 transition-all cursor-pointer"
                >
                  Saya Sudah Tiba di Lokasi Klien
                </button>

                {/* Tombol Tutup */}
                <button
                  type="button"
                  onClick={() => setShowLocationWarningModal(false)}
                  className="w-full py-1 text-neutral-400 hover:text-neutral-600 text-[10px] font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* POPUP KONFIRMASI KESIAPAN MEMIJAT SEBELUM MULAI TIMER                      */}
        {/* ========================================================================= */}
        {showReadyConfirmModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[290px] bg-white rounded-[28px] p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 rounded-full bg-teal-50 text-[#086358] flex items-center justify-center mx-auto border border-teal-200">
                <Play className="w-6 h-6 fill-[#086358] stroke-[#086358] ml-0.5" />
              </div>

              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-neutral-900">
                  Konfirmasi Kesiapan
                </h4>
                <p className="text-[11px] text-neutral-600 leading-relaxed">
                  Apakah Anda sudah berada di tempat klien dan siap untuk memulai sesi pijat sekarang?
                </p>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowReadyConfirmModal(false)}
                  className="flex-1 h-9 rounded-full border border-neutral-300 text-neutral-700 text-xs font-bold hover:bg-neutral-50 active:scale-95 transition-all cursor-pointer"
                >
                  Belum
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReadyConfirmModal(false);
                    verifyLocationAndStartTimer();
                  }}
                  className="flex-1 h-9 rounded-full bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
                >
                  Ya, Siap
                </button>
              </div>
            </div>
          </div>
        )}

        {/* iOS Home Indicator Bar */}
        <div className="pb-1.5 pt-1 flex justify-center bg-white shrink-0">
          <div className="w-32 h-1 bg-neutral-300 rounded-full" />
        </div>
      </main>
    </div>
  );
}

export default function PesananSayaPage() {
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
      <PesananSayaContent />
    </Suspense>
  );
}

