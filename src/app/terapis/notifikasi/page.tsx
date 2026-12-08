"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Trash2, 
  X, 
  Clock, 
  LayoutGrid, 
  Bell, 
  User as UserIcon,
  CheckCircle2
} from "lucide-react";
import EmptyStateIllustration from "@/components/EmptyStateIllustration";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { 
  getReadNotificationIds, 
  markAllNotificationsAsRead, 
  markNotificationAsRead 
} from "@/lib/therapistBadgeStore";
import {
  AppNotification,
  getTherapistDismissedNotifIds,
  dismissTherapistNotification,
  clearAllTherapistNotifications,
  getCustomNotificationEvents,
} from "@/lib/notificationStore";
import {
  isOrderAvailableForTherapist,
  getTherapistOrdersMeta,
  isOrderExpired,
} from "@/lib/therapistOrderStore";

function NotifikasiTerapisContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { orders: cartOrders, allOrders: contextAllOrders } = useCart();

  const therapistName = user?.name || "Antares Bima Kusuma";

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [showConfirmClearAll, setShowConfirmClearAll] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Ambil dismissed IDs
  useEffect(() => {
    setDismissedIds(getTherapistDismissedNotifIds());
    const handleUpdate = () => {
      setDismissedIds(getTherapistDismissedNotifIds());
    };
    window.addEventListener("pijatin_notif_read_updated", handleUpdate);
    return () => {
      window.removeEventListener("pijatin_notif_read_updated", handleUpdate);
    };
  }, []);

  // Ambil semua order riil yang ada
  const allOrders = contextAllOrders && contextAllOrders.length > 0 ? contextAllOrders : cartOrders;

  // Bangun daftar notifikasi dinamis terapis
  const generatedNotifications = useMemo(() => {
    const notifs: AppNotification[] = [];
    const meta = getTherapistOrdersMeta();

    // 1. Notifikasi Akun Mitra Terverifikasi (Terkini)
    notifs.push({
      id: "tn-mitra-verified",
      title: "Akun Mitra Terverifikasi",
      message: `Selamat! Akun kemitraan terapis Anda (${therapistName}) telah disetujui. Anda sudah dapat menerima pesanan layanan pelanggan.`,
      timestamp: "Hari ini",
      orderId: "MITRA-" + (user?.name ? user.name.substring(0, 3).toUpperCase() : "AKTIF"),
      type: "verifikasi",
    });

    // 2. Notifikasi Pesanan Masuk & Jadwal yang relevan
    allOrders.forEach((order) => {
      // Abaikan dummy kadaluarsa
      if (
        order.id?.startsWith("demo-") ||
        order.id === "A7X1999" ||
        order.id === "KT10996" ||
        order.id === "NU99821"
      ) {
        return;
      }

      const executionDate = order.date || "";
      if (isOrderExpired(executionDate)) {
        return;
      }

      const orderMeta = meta[order.id];
      const customerName = order.customerName || "Pelanggan";
      if (customerName === "Matt Shadow" || customerName === "Azen Wahyu") {
        return;
      }

      const firstItem = order.items?.[0];
      const serviceTitle = firstItem?.title || order.title || "Layanan Pijat";
      const duration = firstItem?.duration || "60 Menit";
      const scheduleTime = order.time || "10:00";
      const scheduleDate = executionDate || "Hari Ini";

      // Jika pesanan diambil oleh terapis ini
      if (orderMeta?.takenByTherapist?.trim().toLowerCase() === therapistName.trim().toLowerCase()) {
        if (orderMeta.status === "Selesai" || order.status === "Selesai") {
          notifs.push({
            id: `tn-selesai-${order.id}`,
            title: "Pesanan Selesai & Saldo Ditambahkan",
            message: `Pesanan ${serviceTitle} untuk ${customerName} telah selesai. Pembagian hasil telah masuk ke saldo dompet Anda.`,
            timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
            orderId: order.id,
            type: "selesai",
          });
        } else {
          notifs.push({
            id: `tn-jadwal-${order.id}`,
            title: "Jadwal Layanan Mendekati Waktu",
            message: `Layanan ${serviceTitle} untuk ${customerName} dijadwalkan pada pukul ${scheduleTime} WIB. Mohon persiapkan diri menuju lokasi klien.`,
            timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
            orderId: order.id,
            type: "jadwal",
          });
        }
      } else if (!orderMeta?.takenByTherapist && isOrderAvailableForTherapist(order, therapistName)) {
        // Pesanan baru yang tersedia untuk diambil
        notifs.push({
          id: `tn-baru-${order.id}`,
          title: "Pesanan Baru Masuk!",
          message: `${customerName} memesan layanan ${serviceTitle} (${duration}). Segera periksa dan ambil pesanan sebelum diambil rekan terapis lain.`,
          timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
          orderId: order.id,
          type: "pesanan_baru",
        });
      }
    });

    // Gabungkan event notifikasi dinamis dua arah untuk terapis
    const customEvents = getCustomNotificationEvents().filter(
      (ev) => ev.target === "therapist" || ev.target === "both"
    );

    const combined = [...customEvents, ...notifs];
    const seen = new Set<string>();
    return combined.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [allOrders, therapistName, user, dismissedIds]);

  // Saring notifikasi yang sudah dihapus oleh terapis
  const activeNotifications = useMemo(() => {
    return generatedNotifications.filter((n) => !dismissedIds.includes(n.id));
  }, [generatedNotifications, dismissedIds]);

  // Tandai semua notifikasi terapis sudah dibaca saat halaman ini dibuka
  useEffect(() => {
    const ids = activeNotifications.map((n) => n.id);
    if (ids.length > 0) {
      markAllNotificationsAsRead(ids);
    }
  }, [activeNotifications]);

  const handleClearAll = () => {
    const allIds = activeNotifications.map((n) => n.id);
    clearAllTherapistNotifications(allIds);
    setDismissedIds((prev) => Array.from(new Set([...prev, ...allIds])));
    setShowConfirmClearAll(false);
  };

  const handleDeleteOne = (id: string) => {
    dismissTherapistNotification(id);
    setDismissedIds((prev) => [...prev, id]);
    setDeletingId(null);
  };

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
          <div className="pt-2 pb-4 px-4 flex items-center justify-between">
            <div className="flex items-center">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.location.href = "/terapis/dashboard";
                }}
                className="p-2 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer select-none"
                aria-label="Kembali ke Dashboard"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
              <h1 className="text-sm font-bold tracking-wide ml-1 text-white">
                Notifikasi Terapis
              </h1>
            </div>

            {/* Tombol Hapus Semua */}
            {activeNotifications.length > 0 && (
              <button
                type="button"
                onClick={() => setShowConfirmClearAll(true)}
                className="p-1.5 text-white/90 hover:text-white hover:bg-white/10 rounded-full active:scale-95 transition-all cursor-pointer"
                aria-label="Hapus semua notifikasi"
                title="Hapus semua"
              >
                <Trash2 className="w-5 h-5 stroke-[2]" />
              </button>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* DAFTAR NOTIFIKASI TERAPIS                                                 */}
        {/* ========================================================================= */}
        {activeNotifications.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20 text-center">
            <div className="mb-4">
              <EmptyStateIllustration />
            </div>
            <p className="text-xs font-semibold text-neutral-800 tracking-tight">
              Belum ada notifikasi baru untuk Anda
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 pb-6 scrollbar-none">
            {activeNotifications.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  if (item.type === "pesanan_baru") {
                    router.push(`/terapis/pesanan-layanan/${item.orderId}`);
                  } else if (item.type === "selesai") {
                    router.push(`/terapis/riwayat/${item.orderId}`);
                  } else if (item.type === "jadwal") {
                    // Cek apakah pesanan ini sudah selesai atau masih berjalan
                    const meta = getTherapistOrdersMeta();
                    const orderMeta = meta[item.orderId];
                    if (orderMeta?.status === "Selesai") {
                      router.push(`/terapis/riwayat/${item.orderId}`);
                    } else {
                      router.push(`/terapis/pesanan-saya/${item.orderId}`);
                    }
                  } else if (item.type === "verifikasi") {
                    router.push("/terapis/dashboard");
                  }
                }}
                className={`w-full rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-all relative border cursor-pointer ${
                  item.type === "pesanan_baru"
                    ? "bg-[#EAF7F4] border-emerald-200/90"
                    : "bg-[#F7FAFA] border-neutral-200/70"
                }`}
              >
                {/* Tombol Hapus Satu Notifikasi */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletingId(item.id);
                  }}
                  className="absolute top-3 right-3 p-1 text-neutral-400 hover:text-red-500 active:scale-95 transition-colors rounded-full hover:bg-red-50 cursor-pointer"
                  aria-label="Hapus notifikasi"
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>

                {/* Badge & Title */}
                <div className="flex items-center gap-2 mb-1.5 pr-6">
                  {item.type === "pesanan_baru" && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  )}
                  <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                    {item.title}
                  </h3>
                </div>

                {/* Pesan Notifikasi */}
                <p className="text-[11px] text-neutral-600 font-medium leading-relaxed mb-3 pr-4">
                  {item.message}
                </p>

                {/* Timestamp & ID Pesanan */}
                <div className="flex items-center justify-between text-[9px] text-neutral-500 pt-1.5 border-t border-neutral-200/60">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-neutral-400" />
                    <span>{item.timestamp}</span>
                  </span>
                  <span className="font-semibold text-neutral-700">
                    ID : {item.orderId}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ========================================================================= */}
        {/* BOTTOM NAVIGATION BAR MITRA TERAPIS                                       */}
        {/* ========================================================================= */}
        <div className="bg-[#086358] py-2 px-8 flex items-center justify-around text-white shrink-0 relative z-30">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              window.location.href = "/terapis/dashboard";
            }}
            className="p-2 flex flex-col items-center opacity-75 hover:opacity-100 active:scale-95 transition-all cursor-pointer"
            aria-label="Dashboard Terapis"
          >
            <LayoutGrid className="w-5 h-5 stroke-[2]" />
          </button>

          <div
            className="p-2 relative flex flex-col items-center opacity-100 cursor-default"
            aria-label="Notifikasi Terapis (Aktif)"
          >
            <div className="relative">
              <Bell className="w-5 h-5 stroke-[2]" />
              <span className="w-6 h-0.5 bg-white rounded-full mt-1 block" />
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              window.location.href = "/terapis/profil";
            }}
            className="p-2 flex flex-col items-center opacity-75 hover:opacity-100 active:scale-95 transition-all cursor-pointer"
            aria-label="Profil Terapis"
          >
            <UserIcon className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* iOS Home Indicator Bar */}
        <div className="bg-[#086358] pb-1 flex justify-center">
          <div className="w-32 h-1 bg-white/40 rounded-full" />
        </div>

        {/* ========================================================================= */}
        {/* POPUP: Konfirmasi Hapus Semua                                             */}
        {/* ========================================================================= */}
        {showConfirmClearAll && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="px-5 pt-5 pb-3 text-center">
                <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
                  <Trash2 className="w-5 h-5 text-red-500" />
                </div>
                <h3 className="text-sm font-bold text-neutral-900">Hapus</h3>
                <p className="text-[11px] text-neutral-500 mt-1.5 leading-relaxed">
                  Apakah Anda ingin menghapus seluruh notifikasi terapis?
                </p>
              </div>
              <div className="flex border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setShowConfirmClearAll(false)}
                  className="flex-1 py-3 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 transition-colors border-r border-neutral-100 cursor-pointer"
                >
                  Tidak
                </button>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="flex-1 py-3 text-xs font-bold text-white bg-[#086358] hover:bg-[#064e45] transition-colors cursor-pointer"
                >
                  Iya
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* POPUP: Konfirmasi Hapus Satu                                              */}
        {/* ========================================================================= */}
        {deletingId && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="px-5 pt-5 pb-3 text-center">
                <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
                  <Trash2 className="w-5 h-5 text-red-500" />
                </div>
                <h3 className="text-sm font-bold text-neutral-900">Hapus</h3>
                <p className="text-[11px] text-neutral-500 mt-1.5 leading-relaxed">
                  Apakah Anda ingin menghapus notifikasi ini?
                </p>
              </div>
              <div className="flex border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setDeletingId(null)}
                  className="flex-1 py-3 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 transition-colors border-r border-neutral-100 cursor-pointer"
                >
                  Tidak
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteOne(deletingId)}
                  className="flex-1 py-3 text-xs font-bold text-white bg-[#086358] hover:bg-[#064e45] transition-colors cursor-pointer"
                >
                  Iya
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function NotifikasiTerapisPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900" />}>
      <NotifikasiTerapisContent />
    </Suspense>
  );
}
