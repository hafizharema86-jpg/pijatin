"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { ChevronLeft, MapPin, Check, MessageSquare } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import InAppMapCard from "@/components/InAppMapCard";
import { useCart, OrderItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { markOrderTaken, mapOrderToTherapistCards, getCurrentTherapistGender } from "@/lib/therapistOrderStore";
import { ensureChatThreadForOrder } from "@/lib/therapistChatStore";

function AmbilPesananContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { allOrders, orders } = useCart();
  const { user } = useAuth();

  const orderId = (params?.id as string) || "";
  const itemId = searchParams.get("item") || "item-1";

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
      .catch(() => { });
    return () => {
      isMounted = false;
    };
  }, [matchedOrder, orderId]);

  // Modal State
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [isTakenSuccess, setIsTakenSuccess] = useState(false);

  // Data terapis yang sedang login
  const therapistName = user?.name || "Antares Bima Kusuma";
  const therapistGender = getCurrentTherapistGender(user);

  // Modal Peringatan Gender Tidak Cocok
  const [showGenderMismatchModal, setShowGenderMismatchModal] = useState(false);

  // Data pesanan yang dipilih dari order asli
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
      status: "Menunggu...",
      statusBadge: "Diproseskan",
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

  // Handle Klik Ya pada Konfirmasi Modal
  const handleConfirmAmbil = () => {
    // Hitung total slots untuk order ini
    const totalSlots = matchedOrder?.items
      ? matchedOrder.items.reduce((acc, it) => acc + (it.qty || 1), 0)
      : 1;

    // Tandai pesanan diambil oleh terapis ini (per-slot jika multi-terapis)
    markOrderTaken(orderId, therapistName, itemId, totalSlots);

    // Otomatis buat thread chat & pesan sapaan terapis untuk pesanan ini
    // Jika multi-terapis (totalSlots > 1), pisahkan chat per slot itemId
    const chatId = totalSlots > 1 ? `${orderId}__${itemId}` : orderId;
    ensureChatThreadForOrder({
      orderId: chatId,
      customerName: orderDetail.customerName,
      therapistName,
      peopleCount: 1,
      date: orderDetail.executionDate,
      status: "Dijadwalkan",
    });

    // Sinkronkan status & nama terapis ke database via API
    fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: orderId,
        status: "Diproses",
        therapistName,
      }),
    }).catch(() => {});

    // Ambil metadata terkini setelah diambil untuk mengetahui status Slot 1 & Slot 2
    let therapistMeta: any = null;
    try {
      const metaStr = localStorage.getItem("pijatin_therapist_orders_meta");
      if (metaStr) {
        therapistMeta = JSON.parse(metaStr)[orderId];
      }
    } catch {
      // ignore
    }

    const isSlot2 = itemId === "item-2";
    const slotNumber = isSlot2 ? 2 : 1;
    const isMultiTherapist = totalSlots >= 2 || therapistMeta?.totalTherapistsNeeded === 2;

    // Pemicu Notifikasi Dua Arah: Terapis Diperoleh & Menuju Lokasi
    try {
      import("@/lib/notificationStore").then(({ pushNotificationEvent }) => {
        if (isMultiTherapist) {
          const t1Name = therapistMeta?.therapist1 || (slotNumber === 1 ? therapistName : null);
          const t2Name = therapistMeta?.therapist2 || (slotNumber === 2 ? therapistName : null);
          const bothTaken = Boolean(t1Name && t2Name);

          if (bothTaken) {
            // Kedua terapis sudah lengkap didapatkan!
            pushNotificationEvent({
              id: `notif-${orderId}-both-therapists-found`,
              orderId: orderId,
              title: "Kedua Terapis Lengkap Didapatkan! 🎉",
              message: `Hebat! Seluruh kebutuhan 2 terapis untuk pesanan Anda telah terpenuhi: Terapis 1 (${t1Name}) dan Terapis 2 (${t2Name}) keduanya telah menerima pesanan dan bersiap menuju alamat Anda.`,
              type: "terapis_menuju",
              target: "customer",
            });
          } else {
            // Terapis 1 atau Terapis 2 didapatkan (slot parsial)
            pushNotificationEvent({
              id: `notif-${orderId}-therapist-${slotNumber}-found`,
              orderId: orderId,
              title: `Terapis ${slotNumber} Ditemukan (${therapistName})`,
              message: `Kabar baik! Mitra ${therapistName} telah menerima slot Terapis ${slotNumber} (${orderDetail.serviceTitle}) dan sedang bersiap menuju lokasi Anda. Sistem sedang mencocokkan sisa slot terapis berikutnya.`,
              type: "terapis_menuju",
              target: "customer",
            });
          }
        } else {
          // 1 Terapis tunggal
          pushNotificationEvent({
            id: `notif-${orderId}-therapist-found`,
            orderId: orderId,
            title: "Terapis Ditemukan & Menuju Lokasi",
            message: `Kabar baik! Mitra terapis ${therapistName} telah menerima pesanan Anda (${orderDetail.serviceTitle}) dan sedang bersiap menuju alamat Anda.`,
            type: "terapis_menuju",
            target: "customer",
          });
        }

        // Notifikasi untuk Terapis sendiri: Pesanan berhasil diambil
        pushNotificationEvent({
          id: `notif-${orderId}-therapist-${therapistName}-taken`,
          orderId: orderId,
          title: "Pesanan Berhasil Diambil",
          message: `Anda telah mengambil pesanan ${orderDetail.serviceTitle} untuk ${orderDetail.customerName}. Silakan menuju alamat klien dan nyalakan timer setelah tiba di lokasi.`,
          type: "jadwal",
          target: "therapist",
        });
      });
    } catch (e) {
      console.error(e);
    }

    setShowConfirmModal(false);
    setIsTakenSuccess(true);
    setShowSuccessModal(true);
  };

  // Tutup Modal Sukses
  const handleCloseSuccess = () => {
    setShowSuccessModal(false);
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
        {/* TOP BREADCRUMB NAVIGATION: < Pesanan Layanan > Detail > Ambil Pesanan     */}
        {/* ========================================================================= */}
        <div className="px-5 pt-3.5 pb-2.5 flex items-center gap-1.5 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => router.push(`/terapis/pesanan-layanan/${orderId}`)}
            className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
            aria-label="Kembali"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>
          <div className="flex items-center gap-1 text-[11px] overflow-hidden whitespace-nowrap">
            <button
              onClick={() => router.push("/terapis/layanan-selengkapnya")}
              className="font-bold text-neutral-800 hover:text-[#086358] cursor-pointer"
            >
              Pesanan Layanan
            </button>
            <span className="text-neutral-400 font-bold">&gt;</span>
            <button
              onClick={() => router.push(`/terapis/pesanan-layanan/${orderId}`)}
              className="font-bold text-neutral-800 hover:text-[#086358] cursor-pointer"
            >
              Detail
            </button>
            <span className="text-neutral-400 font-bold">&gt;</span>
            <span className="font-bold text-[#086358]">Ambil Pesanan</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SCROLLABLE MAIN CONTENT                                                   */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-4 pt-1.5 pb-6 space-y-3.5 scrollbar-none">

          {/* BANNER NAMA TERAPIS HIJAU GELAP */}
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
            {/* Header: Nama & ID Pesanan vs Status */}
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

            {/* Tombol Lokasi Pijatin (Membuka Bottom Sheet Frame 1261153685) */}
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

            {/* Alamat Lengkap */}
            <div>
              <p className="text-[9px] text-neutral-500 font-normal">Alamat</p>
              <p className="text-[10px] text-neutral-800 font-medium leading-relaxed mt-0.5">
                {orderDetail.alamat}
              </p>
            </div>

            {/* Peta OpenStreetMap In-App Titik Lokasi Klien */}
            <InAppMapCard alamat={orderDetail.alamat} />
          </div>

          {/* DUA TOMBOL DI BAWAH */}
          <div className="pt-2 space-y-2.5 pb-2">
            {/* Tombol Status: Pesanan Terisi Terapis */}
            <button
              type="button"
              disabled
              className="w-full h-11 rounded-2xl bg-[#f6f7f8] text-neutral-600 text-xs font-bold flex items-center justify-center cursor-default select-none border border-neutral-200/50"
            >
              Pesanan Terisi Terapis
            </button>

            {/* Tombol Pesanan Saya (Hijau Teal Pekat) */}
            {(() => {
              const isMaleSlot = orderDetail.gender === "male";
              const isMaleTherapist = therapistGender.toLowerCase().includes("laki");
              const isGenderMatch = isMaleSlot === isMaleTherapist;
              const isAlreadyMySlot = orderDetail.assignedTherapistName === therapistName || isTakenSuccess;

              // Jika slot ini sudah pernah diambil oleh terapis yang sedang login ini
              if (isAlreadyMySlot) {
                return (
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/terapis/pesanan-saya/${orderId}?item=${itemId}`);
                    }}
                    className="w-full h-11 rounded-2xl bg-[#0b5f56] hover:bg-[#084e46] active:scale-[0.99] text-white text-xs font-bold flex items-center justify-center transition-all cursor-pointer shadow-sm"
                  >
                    Buka Pesanan Saya
                  </button>
                );
              }

              // Jika slot ini sudah diambil terapis lain
              if (orderDetail.isSlotTaken) {
                return (
                  <div className="w-full h-11 rounded-2xl bg-neutral-100 text-neutral-500 text-xs font-bold flex items-center justify-center border border-neutral-200">
                    Sudah Diambil ({orderDetail.assignedTherapistName || "Terapis Lain"})
                  </div>
                );
              }

              // Jika gender slot ini tidak cocok dengan akun terapis
              if (!isGenderMatch) {
                return (
                  <div className="w-full h-11 rounded-2xl bg-neutral-100 text-neutral-400 text-xs font-bold flex items-center justify-center border border-neutral-200">
                    Khusus Terapis {isMaleSlot ? "Laki-Laki" : "Perempuan"}
                  </div>
                );
              }

              return (
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirmModal(true);
                  }}
                  className="w-full h-11 rounded-2xl bg-[#0b5f56] hover:bg-[#084e46] active:scale-[0.99] text-white text-xs font-bold flex items-center justify-center transition-all cursor-pointer shadow-sm"
                >
                  Ambil Pesanan
                </button>
              );
            })()}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* POPUP 1: MODAL KONFIRMASI AMBIL PESANAN                                  */}
        {/* ========================================================================= */}
        {showConfirmModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-[28px] p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
              {/* Icon Tanda Seru Hijau Teal Bulat */}
              <div className="w-14 h-14 rounded-2xl bg-[#0b5f56] text-white flex items-center justify-center mx-auto shadow-sm">
                <span className="text-3xl font-black">!</span>
              </div>

              {/* Teks Konfirmasi */}
              <p className="text-xs font-bold text-neutral-800 leading-snug px-2">
                Apakah anda sesuai mengambil pesanan ini?
              </p>

              {/* Tombol Tidak / Ya */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 h-9 rounded-full border border-neutral-300 text-neutral-700 text-xs font-bold hover:bg-neutral-50 active:scale-95 transition-all cursor-pointer"
                >
                  Tidak
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAmbil}
                  className="flex-1 h-9 rounded-full bg-[#0b5f56] hover:bg-[#084e46] text-white text-xs font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
                >
                  Ya
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* POPUP 2: MODAL POP UP PEMESANAN BERHASIL                                 */}
        {/* ========================================================================= */}
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-[28px] p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
              {/* Icon Centang Bulat Hijau Teal */}
              <div className="w-14 h-14 rounded-full bg-[#0b5f56] text-white flex items-center justify-center mx-auto shadow-sm">
                <Check className="w-7 h-7 stroke-[3.5]" />
              </div>

              {/* Teks Pesanan Berhasil Diambil */}
              <p className="text-xs font-bold text-neutral-800 leading-relaxed px-1">
                Pesanan BERHASIL diambil.Silakan menunggu hingga hari pelaksanaan.
              </p>

              {/* Tombol Tutup / OK */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowSuccessModal(false);
                    router.push(`/terapis/pesanan-saya/${orderId}?item=${itemId}`);
                  }}
                  className="w-full h-9 rounded-full bg-[#0b5f56] hover:bg-[#084e46] text-white text-xs font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
                >
                  Lihat Pesanan Saya
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* FRAME 1261153685: BOTTOM SHEET PILIH TINDAKAN LOKASI / MAPS               */}
        {/* ========================================================================= */}
        {showMapModal && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex flex-col justify-end animate-in fade-in duration-200">
            <div className="w-full bg-white rounded-t-[28px] p-5 pb-7 space-y-4 shadow-2xl animate-in slide-in-from-bottom duration-300">
              {/* Header Bottom Sheet: Panah Kiri & Judul */}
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

              {/* Dua Tombol Pilihan Peta */}
              <div className="space-y-3 pt-1">
                {/* 1. Buka Peta */}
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

                {/* 2. Buka di Google Maps */}
                <button
                  type="button"
                  onClick={() => {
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

        {/* iOS Home Indicator Bar */}
        <div className="pb-1.5 pt-1 flex justify-center bg-white shrink-0">
          <div className="w-32 h-1 bg-neutral-300 rounded-full" />
        </div>
      </main>
    </div>
  );
}

export default function AmbilPesananPage() {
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
      <AmbilPesananContent />
    </Suspense>
  );
}

