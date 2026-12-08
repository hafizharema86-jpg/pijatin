"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Trash2, X, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import EmptyStateIllustration from "@/components/EmptyStateIllustration";
import BottomNav from "@/components/BottomNav";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useAuth } from "@/context/AuthContext";
import { useCart, OrderItem } from "@/context/CartContext";
import {
  AppNotification,
  getCustomerDismissedNotifIds,
  dismissCustomerNotification,
  clearAllCustomerNotifications,
  getCustomNotificationEvents,
} from "@/lib/notificationStore";
import { isOrderExpired, getTherapistOrdersMeta, getScheduleOverdueStatus } from "@/lib/therapistOrderStore";

export default function NotifikasiPage() {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const { orders, allOrders } = useCart();

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [showConfirmClearAll, setShowConfirmClearAll] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setDismissedIds(getCustomerDismissedNotifIds());
    const handleUpdate = () => {
      setDismissedIds(getCustomerDismissedNotifIds());
      setTick((prev) => prev + 1);
    };
    window.addEventListener("pijatin_customer_notif_updated", handleUpdate);
    window.addEventListener("pijatin_order_status_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("pijatin_customer_notif_updated", handleUpdate);
      window.removeEventListener("pijatin_order_status_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // Ambil pesanan customer yang relevan (hanya milik akun yang sedang login)
  const customerOrders = useMemo(() => {
    const list = orders || [];
    // Jangan tampilkan order dummy bawaan
    return list.filter((order) => {
      if (order.id?.startsWith("demo-") || order.id === "A7X1999" || order.id === "KT10996" || order.id === "NU99821") {
        return false;
      }
      return true;
    });
  }, [orders, tick]);

  // Bangun daftar notifikasi dinamis berdasarkan riwayat dan status pesanan customer saat ini
  const generatedNotifications = useMemo(() => {
    if (!isLoggedIn) return [];

    const notifs: AppNotification[] = [];

    // Notifikasi selamat datang / akun terverifikasi
    notifs.push({
      id: "cust-welcome",
      orderId: "USR-" + (user?.name ? user.name.substring(0, 3).toUpperCase() : "AKUN"),
      title: "Verifikasi Berhasil",
      message: `Halo ${user?.name || "Pelanggan"}, akun Anda telah aktif dan siap digunakan untuk memesan layanan pijat profesional.`,
      timestamp: "Hari ini",
      type: "verifikasi",
    });

    // Ambil metadata terapis aktif
    const metaMap = getTherapistOrdersMeta();

    // Notifikasi untuk setiap pesanan aktif
    customerOrders.forEach((order) => {
      const firstItem = order.items?.[0];
      const serviceTitle = firstItem?.title || order.title || "Layanan Pijat";
      const scheduleTime = order.time || "10:00";
      const scheduleDate = order.date || "Hari ini";
      const orderMeta = metaMap[order.id];
      const needs2 = (orderMeta?.totalTherapistsNeeded === 2) || (order.items && order.items.reduce((acc, it) => acc + (it.qty || 1), 0) >= 2);

      if (order.status === "Dibatalkan") {
        notifs.push({
          id: `cust-${order.id}-cancelled-refund`,
          orderId: order.id,
          title: "Pengembalian Dana (Refund 100%) Diproses",
          message: `Pesanan ${serviceTitle} (${scheduleTime} WIB) telah dibatalkan. Dana sebesar Rp${(order.price || 0).toLocaleString("id-ID")} ditransfer balik ke rekening/e-wallet asal (${order.paymentMethod || "Transfer"}) maks. 1×24 jam.`,
          timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
          type: "pembayaran",
        });
      } else if (order.status === "Selesai") {
        notifs.push({
          id: `cust-${order.id}-completed`,
          orderId: order.id,
          title: "Layanan Selesai",
          message: `Layanan ${serviceTitle} Anda telah selesai. Terima kasih telah mempercayakan kenyamanan Anda kepada Pijat.In.`,
          timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
          type: "selesai",
        });
      } else if (order.status === "Menunggu Verifikasi" || order.paymentStatus === "Menunggu Verifikasi") {
        notifs.push({
          id: `cust-${order.id}-pay-verify`,
          orderId: order.id,
          title: "Pembayaran Sedang Diverifikasi",
          message: `Bukti pembayaran untuk ${serviceTitle} telah dikirim dan sedang diverifikasi oleh admin.`,
          timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
          type: "pembayaran",
        });
      } else if (order.status === "Diproses" || order.paymentStatus === "Lunas") {
        const overdue = getScheduleOverdueStatus(order.date, order.time, orderMeta);
        if (overdue.isAutoCancelled) {
          notifs.push({
            id: `cust-${order.id}-auto-cancelled`,
            orderId: order.id,
            title: "Pengembalian Dana (Refund 100%) Diproses",
            message: `Pesanan ${serviceTitle} (${scheduleTime} WIB) dibatalkan karena terapis tidak tersedia. Dana sebesar Rp${(order.price || 0).toLocaleString("id-ID")} ditransfer balik ke rekening/e-wallet asal (${order.paymentMethod || "Transfer"}) maks. 1×24 jam.`,
            timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
            type: "pembayaran",
          });
        } else if (overdue.isGracePeriod) {
          notifs.push({
            id: `cust-${order.id}-grace-period`,
            orderId: order.id,
            title: "Jadwal Mulai Terlewat - Belum Ada Terapis",
            message: `Jadwal ${serviceTitle} (${scheduleTime} WIB) sudah lewat ${overdue.minutesPast} menit. Ketuk untuk Ubah Jadwal (Gratis) atau Batalkan (Refund 100%).`,
            timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
            type: "jadwal",
          });
        } else if (needs2) {
          const t1 = orderMeta?.therapist1;
          const t2 = orderMeta?.therapist2;
          if (t1 && t2) {
            notifs.push({
              id: `cust-${order.id}-both-found-status`,
              orderId: order.id,
              title: "2 Terapis Lengkap Menuju Lokasi",
              message: `Kedua mitra terapis Anda (${t1} & ${t2}) telah terkonfirmasi dan sedang bersiap menuju lokasi Anda untuk jadwal ${scheduleTime} WIB (${scheduleDate}).`,
              timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
              type: "terapis_menuju",
            });
          } else if (t1 || t2) {
            const foundTherapist = t1 || t2;
            const slotNum = t1 ? "1" : "2";
            notifs.push({
              id: `cust-${order.id}-partial-therapist-status`,
              orderId: order.id,
              title: `Terapis ${slotNum} Didapatkan (${foundTherapist})`,
              message: `Mitra ${foundTherapist} telah menerima slot Terapis ${slotNum}. Sistem saat ini sedang mencocokkan mitra terapis kedua untuk Anda.`,
              timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
              type: "terapis_menuju",
            });
          } else {
            notifs.push({
              id: `cust-${order.id}-confirmed`,
              orderId: order.id,
              title: "Pesanan Dikonfirmasi (2 Terapis)",
              message: `Pesanan ${serviceTitle} Anda dijadwalkan pada ${scheduleTime} WIB (${scheduleDate}). Sistem sedang mencarikan 2 terapis profesional untuk Anda.`,
              timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
              type: "jadwal",
            });
          }
        } else {
          notifs.push({
            id: `cust-${order.id}-confirmed`,
            orderId: order.id,
            title: "Pesanan Dikonfirmasi",
            message: `Pesanan ${serviceTitle} Anda dijadwalkan pada ${scheduleTime} WIB (${scheduleDate}). Terapis sedang dipersiapkan.`,
            timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
            type: "jadwal",
          });
        }
      } else {
        notifs.push({
          id: `cust-${order.id}-pending`,
          orderId: order.id,
          title: "Pesanan Berhasil Dibuat",
          message: `Pesanan ${serviceTitle} telah berhasil dibuat. Silakan selesaikan pembayaran untuk melanjutkan.`,
          timestamp: `${scheduleTime} WIB, ${scheduleDate}`,
          type: "pesanan_baru",
        });
      }
    });

    // Gabungkan event notifikasi dinamis dua arah khusus untuk pesanan milik customer ini
    const myOrderIds = new Set(customerOrders.map((o) => o.id));
    const customEvents = getCustomNotificationEvents().filter(
      (ev) =>
        (ev.target === "customer" || ev.target === "both") &&
        (myOrderIds.has(ev.orderId) || ev.orderId.startsWith("USR-"))
    );

    // Satukan dengan mengutamakan event notifikasi terbaru di bagian paling atas
    const combined = [...customEvents, ...notifs];
    const seen = new Set<string>();
    return combined.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [isLoggedIn, user, customerOrders, dismissedIds, tick]);

  // Saring yang telah dihapus oleh pengguna
  const activeNotifications = useMemo(() => {
    return generatedNotifications.filter((n) => !dismissedIds.includes(n.id));
  }, [generatedNotifications, dismissedIds]);

  const handleClearAll = () => {
    const allIds = activeNotifications.map((n) => n.id);
    clearAllCustomerNotifications(allIds);
    setDismissedIds((prev) => Array.from(new Set([...prev, ...allIds])));
    setShowConfirmClearAll(false);
  };

  const handleDeleteOne = (id: string) => {
    dismissCustomerNotification(id);
    setDismissedIds((prev) => [...prev, id]);
    setDeletingId(null);
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Top Dark Teal Header Bar with iOS Status Bar */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Title Bar */}
          <div className="pt-2 pb-4 px-4 flex items-center justify-between">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => router.back()}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
                aria-label="Kembali"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
              <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
                Notifikasi
              </h1>
            </div>

            {/* Trash / Delete All button on right */}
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

        {/* Content Area */}
        {activeNotifications.length === 0 ? (
          /* Empty State */
          <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20 text-center">
            <div className="mb-4">
              <EmptyStateIllustration />
            </div>
            <p className="text-xs font-semibold text-neutral-800 tracking-tight">
              {isLoggedIn
                ? "Anda belum memiliki notifikasi"
                : "Silakan login terlebih dahulu untuk melihat notifikasi Anda"}
            </p>
          </div>
        ) : (
          /* Notification Card List */
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 pb-24 scrollbar-none">
            {activeNotifications.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  if (item.orderId && !item.orderId.startsWith("USR-")) {
                    if (item.type === "selesai") {
                      router.push(`/riwayat/${item.orderId}/ulasan`);
                    } else {
                      router.push(`/riwayat/${item.orderId}`);
                    }
                  }
                }}
                className={`w-full border rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-shadow relative cursor-pointer ${
                  item.type === "jadwal" || item.type === "pesanan_baru"
                    ? "bg-[#E8F8F5] border-teal-100/90"
                    : "bg-[#F8FAFA] border-neutral-200/70"
                }`}
              >
                {/* Tombol hapus satu notifikasi */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletingId(item.id);
                  }}
                  className="absolute top-3 right-3 p-1 text-neutral-400 hover:text-red-500 active:scale-95 transition-colors rounded-full hover:bg-red-50 cursor-pointer"
                  aria-label={`Hapus notifikasi ${item.title}`}
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>

                {/* Notification Title */}
                <div className="flex items-center gap-2 mb-1 pr-6">
                  {item.type === "jadwal" && (
                    <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0" />
                  )}
                  <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                    {item.title}
                  </h3>
                </div>

                {/* Message Body */}
                <p className="text-[11px] text-neutral-600 font-medium leading-relaxed mb-3 pr-4">
                  {item.message}
                </p>

                {/* Timestamp & ID Pesanan */}
                <div className="flex items-center justify-between text-[9px] text-neutral-500 pt-1.5 border-t border-teal-200/40">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-neutral-400" />
                    <span>{item.timestamp}</span>
                  </span>
                  <span className="font-semibold text-neutral-600">
                    ID : {item.orderId}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Navigation Bar */}
        <BottomNav activeTab="notifikasi" />

        {/* Bottom Navigation Bar */}
        <BottomNav activeTab="notifikasi" hasUnreadNotification={false} />

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1 inset-x-0 flex justify-center pointer-events-none z-30">
          <div className="w-32 h-1 bg-neutral-300 rounded-full" />
        </div>

        {/* Popup: Konfirmasi Hapus Semua */}
        {showConfirmClearAll && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="px-5 pt-5 pb-3 text-center">
                <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
                  <Trash2 className="w-5 h-5 text-red-500" />
                </div>
                <h3 className="text-sm font-bold text-neutral-900">Hapus</h3>
                <p className="text-[11px] text-neutral-500 mt-1.5 leading-relaxed">
                  Apakah Anda ingin menghapus seluruh notifikasi?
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

        {/* Popup: Konfirmasi Hapus Satu */}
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
