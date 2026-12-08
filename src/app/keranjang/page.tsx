"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Trash2, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Check, 
  MapPin, 
  Calendar, 
  Clock, 
  CreditCard, 
  CheckCircle2, 
  ArrowRight,
  ChevronRight,
  AlertCircle,
  X
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart, CartItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function KeranjangPage() {
  const router = useRouter();
  const { isLoggedIn, addresses } = useAuth();
  const { 
    cartItems, 
    totalCartCount, 
    removeFromCart, 
    updateQuantity, 
    toggleSelectItem, 
    toggleSelectAll, 
    isAllSelected, 
    totalSelectedPrice, 
    deleteSelected,
    clearCart,
    createOrder
  } = useCart();

  // State checkout modal & flow
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastOrderId, setLastOrderId] = useState("");
  // State popup konfirmasi hapus satu item
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);

  // Checkout inputs
  const primaryAddress = addresses.find((a) => a.isPrimary) || addresses[0];
  const [selectedAddressDetail, setSelectedAddressDetail] = useState(
    primaryAddress 
      ? `${primaryAddress.detail}, ${primaryAddress.kecamatan}, ${primaryAddress.kabupaten}`
      : "Gang cabe raya no 45 RT 04/RW 02 Wonocatur, Banguntapan, Bantul, D.I Yogyakarta"
  );
  const [selectedDate, setSelectedDate] = useState("Hari Ini (31 Okt)");
  const [selectedTime, setSelectedTime] = useState("14:00 WIB");
  const [paymentMethod, setPaymentMethod] = useState("BCA Virtual Account");
  const [notes, setNotes] = useState("");
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  // Selected items list
  const selectedItems = cartItems.filter((item) => item.selected);

  const handleStartCheckout = () => {
    if (cartItems.length === 0) return;

    // If no items selected yet, select all by default
    if (selectedItems.length === 0) {
      toggleSelectAll(true);
    }
    // Langsung arahkan ke halaman Pembayaran sesuai alur terusan detail & edit
    router.push("/pembayaran");
  };

  const handleConfirmOrder = () => {
    const itemsToOrder = selectedItems.length > 0 ? selectedItems : cartItems;
    if (itemsToOrder.length === 0) return;

    const newOrder = createOrder({
      items: itemsToOrder,
      address: selectedAddressDetail,
      paymentMethod,
      date: selectedDate,
      time: selectedTime,
      notes,
    });

    setLastOrderId(newOrder.id);
    setShowCheckoutModal(false);
    // Langsung arahkan ke Halaman Nota & Upload Struk!
    router.push(`/pembayaran?step=nota&orderId=${newOrder.id}`);
  };

  const formattedDisplayTotal = `Rp ${totalSelectedPrice.toLocaleString("id-ID")}`;

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Top Dark Teal Header Bar */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Top Header Navigation */}
          <div className="pt-2 pb-4 px-4 flex items-center justify-between">
            <div className="flex items-center">
              <Link
                href="/"
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center"
                aria-label="Kembali ke Beranda"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </Link>
              <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
                Keranjang Saya ({totalCartCount})
              </h1>
            </div>

            {/* Right Icons: Clear Cart / Trash & Shopping Bag */}
            <div className="flex items-center gap-2">
              {cartItems.length > 0 && (
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="p-1.5 text-white/90 hover:text-white hover:bg-white/10 rounded-full active:scale-95 transition-all cursor-pointer"
                  title="Hapus item keranjang"
                  aria-label="Hapus item keranjang"
                >
                  <Trash2 className="w-5 h-5 stroke-[2]" />
                </button>
              )}
              <div className="p-1.5 text-white">
                <ShoppingBag className="w-5 h-5 stroke-[2]" />
              </div>
            </div>
          </div>
        </div>

        {/* Cart Item List Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 pb-28">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center mb-3 text-[#0B5C52]">
                <ShoppingBag className="w-8 h-8 stroke-[1.8]" />
              </div>
              <h3 className="text-xs font-bold text-neutral-800">
                Keranjang Anda masih kosong
              </h3>
              <p className="text-[11px] text-neutral-400 mt-1 max-w-[220px]">
                Pilih layanan pijat relaksasi favorit Anda dan masukkan ke keranjang
              </p>
              <Link
                href="/layanan"
                className="mt-4 px-4 py-2 bg-[#0B5C52] text-white text-xs font-semibold rounded-xl hover:bg-[#08473f] active:scale-95 transition-all"
              >
                Jelajahi Layanan
              </Link>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-neutral-100 rounded-2xl p-3 shadow-2xs flex items-center gap-3 relative hover:border-teal-100 transition-all"
              >
                {/* Circle Checkbox */}
                <button
                  type="button"
                  onClick={() => toggleSelectItem(item.id)}
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                    item.selected
                      ? "bg-[#2EB8A3] border-[#2EB8A3] text-white"
                      : "border-neutral-300 hover:border-neutral-400 bg-white"
                  }`}
                  aria-label={`Pilih ${item.title}`}
                >
                  {item.selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>

                {/* Service Thumbnail & Info */}
                <div 
                  onClick={() => toggleSelectItem(item.id)}
                  className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer select-none"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-neutral-100">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 pr-6">
                    <h3 className="text-xs font-bold text-neutral-800 truncate">
                      {item.title}
                    </h3>
                    <p className="text-[10px] text-neutral-400 mt-0.5 truncate">
                      Terapis {item.therapistGender} | {item.duration}
                    </p>
                    <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
                      <p className="text-xs font-extrabold text-[#0B5C52]">
                        Rp{(item.price * item.quantity).toLocaleString("id-ID")}
                      </p>
                      {item.quantity > 1 && (
                        <span className="text-[9px] text-neutral-400 font-normal">
                          (@Rp{item.price.toLocaleString("id-ID")})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Delete button (single item) */}
                <button
                  type="button"
                  onClick={() => setDeletingItemId(item.id)}
                  className="absolute top-3 right-3 text-neutral-400 hover:text-red-500 active:scale-95 transition-colors p-1"
                  aria-label={`Hapus ${item.title}`}
                >
                  <Trash2 className="w-4 h-4 stroke-[2]" />
                </button>
                {/* Stepper Quantity [-] 1 [+] */}
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-neutral-50 border border-neutral-200 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, -1)}
                    className="w-5 h-5 rounded bg-[#2EB8A3]/10 hover:bg-[#2EB8A3]/20 text-[#0B5C52] flex items-center justify-center active:scale-90 transition-all cursor-pointer"
                    aria-label="Kurangi jumlah"
                  >
                    <Minus className="w-3 h-3 stroke-[2.5]" />
                  </button>
                  <span className="text-[11px] font-bold text-neutral-800 px-1.5 min-w-[16px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, 1)}
                    className="w-5 h-5 rounded bg-[#2EB8A3]/10 hover:bg-[#2EB8A3]/20 text-[#0B5C52] flex items-center justify-center active:scale-90 transition-all cursor-pointer"
                    aria-label="Tambah jumlah"
                  >
                    <Plus className="w-3 h-3 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bottom Checkout Sticky Bar matching Screen 4 */}
        {cartItems.length > 0 && (
          <div className="absolute bottom-0 inset-x-0 bg-white border-t border-neutral-100 px-4 py-3 flex items-center justify-between z-20 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
            {/* Select All Checkbox */}
            <div 
              onClick={() => toggleSelectAll()}
              className="flex items-center gap-2 cursor-pointer select-none"
            >
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  isAllSelected
                    ? "bg-[#2EB8A3] border-[#2EB8A3] text-white"
                    : "border-neutral-300 bg-white"
                }`}
              >
                {isAllSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
              <span className="text-xs font-semibold text-neutral-700">Semua</span>
            </div>

            {/* Total and Order Button */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[9px] text-neutral-400 block -mb-0.5">Total:</span>
                <span className="text-xs font-bold text-neutral-900">
                  {totalSelectedPrice > 0 ? formattedDisplayTotal : "Rp 0"}
                </span>
              </div>

              <button
                type="button"
                onClick={handleStartCheckout}
                className="px-4 py-2 bg-[#2EB8A3] hover:bg-[#269b89] active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Pesan Sekarang
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* CHECKOUT MODAL / BOTTOM SHEET */}
        {/* ========================================================================= */}
        {showCheckoutModal && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-5 animate-in fade-in duration-200">
            <div className="relative w-full max-w-[370px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl flex flex-col animate-in slide-in-from-bottom-5 duration-200 max-h-[90vh] overflow-y-auto">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <h3 className="text-sm font-bold text-neutral-800">
                  Konfirmasi Pemesanan
                </h3>
                <button
                  onClick={() => setShowCheckoutModal(false)}
                  className="p-1.5 text-neutral-400 hover:text-neutral-700 active:scale-95 rounded-full hover:bg-neutral-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Address Selection */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-neutral-700 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0B5C52]" />
                    Alamat Layanan
                  </span>
                  <Link
                    href="/alamat"
                    className="text-[10px] font-semibold text-[#2EB8A3] hover:underline"
                  >
                    Ubah
                  </Link>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-[11px] text-neutral-600">
                  <p className="font-semibold text-neutral-800 mb-0.5">Rumah (Utama)</p>
                  <p className="line-clamp-2 leading-relaxed text-neutral-600">
                    {selectedAddressDetail}
                  </p>
                </div>
              </div>

              {/* Schedule Selection */}
              <div className="mt-3.5">
                <span className="text-[11px] font-bold text-neutral-700 flex items-center gap-1.5 mb-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#0B5C52]" />
                  Jadwal Kedatangan
                </span>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {["Hari Ini (31 Okt)", "Besok (1 Nov)"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDate(d)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border text-center transition-all ${
                        selectedDate === d
                          ? "bg-teal-50 border-[#0B5C52] text-[#0B5C52] font-bold"
                          : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {["10:00 WIB", "14:00 WIB", "18:30 WIB"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSelectedTime(t)}
                      className={`py-1 px-2 rounded-lg text-[10px] font-medium border text-center transition-all ${
                        selectedTime === t
                          ? "bg-teal-50 border-[#0B5C52] text-[#0B5C52] font-bold"
                          : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              <div className="mt-3.5">
                <span className="text-[11px] font-bold text-neutral-700 flex items-center gap-1.5 mb-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#0B5C52]" />
                  Metode Pembayaran
                </span>
                <div className="space-y-1.5">
                  {[
                    "BCA Virtual Account",
                    "Mandiri Virtual Account",
                    "BNI Virtual Account",
                    "BRI Virtual Account",
                    "BSI Virtual Account",
                    "CIMB Niaga Virtual Account",
                    "Permata Virtual Account",
                    "QRIS / GoPay / OVO",
                    "ShopeePay",
                    "DANA",
                    "Tunai (Bayar di Tempat)",
                  ].map((method) => (
                    <label
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                        paymentMethod === method
                          ? "bg-teal-50/60 border-[#2EB8A3] text-neutral-800 font-semibold"
                          : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                      }`}
                    >
                      <span>{method}</span>
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          paymentMethod === method
                            ? "border-[#2EB8A3] bg-[#2EB8A3]"
                            : "border-neutral-300"
                        }`}
                      >
                        {paymentMethod === method && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Order Item Summary */}
              <div className="mt-3.5 border-t border-dashed border-neutral-200 pt-3">
                <span className="text-[11px] font-bold text-neutral-700 block mb-1.5">
                  Ringkasan Biaya
                </span>
                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between text-neutral-500">
                    <span>Subtotal Layanan ({selectedItems.length || cartItems.length} item)</span>
                    <span>Rp {totalSelectedPrice.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between text-neutral-500">
                    <span>Biaya Transport Terapis</span>
                    <span className="text-emerald-600 font-semibold">Gratis</span>
                  </div>
                  <div className="flex justify-between text-neutral-500">
                    <span>Biaya Layanan Aplikasi</span>
                    <span>Rp 2.000</span>
                  </div>
                  <div className="flex justify-between text-neutral-900 font-bold text-xs pt-1.5 border-t border-neutral-100">
                    <span>Total Pembayaran</span>
                    <span className="text-[#0B5C52]">
                      Rp {(totalSelectedPrice + 2000).toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-neutral-100 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCheckoutModal(false)}
                  className="w-1/3 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-xl active:scale-95 transition-all"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmOrder}
                  className="flex-1 py-2.5 bg-[#0B5C52] hover:bg-[#08473f] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Konfirmasi & Pesan
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUCCESS MODAL */}
        {/* ========================================================================= */}
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-5 animate-in fade-in duration-200">
            <div className="relative w-full max-w-[320px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
              
              <div className="w-14 h-14 rounded-full bg-teal-50 border-4 border-teal-100 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-8 h-8 text-[#0B5C52]" />
              </div>

              <h3 className="text-sm font-bold text-neutral-800">
                Pesanan Berhasil Dibuat!
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">
                ID Pesanan: <span className="font-bold text-[#0B5C52]">{lastOrderId}</span>
              </p>
              <p className="text-[10px] text-neutral-400 mt-1">
                Terapis profesional kami akan segera menuju lokasi Anda sesuai jadwal.
              </p>

              <div className="mt-5 w-full space-y-2">
                <button
                  onClick={() => router.push(`/pembayaran?step=nota&orderId=${lastOrderId}`)}
                  className="w-full py-2.5 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  Buka Nota & Upload Bukti Pembayaran
                </button>
                <button
                  onClick={() => router.push("/riwayat")}
                  className="w-full py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  Lihat Riwayat Pesanan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* CONFIRM CLEAR CART MODAL */}
        {/* ========================================================================= */}
        {showConfirmClear && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-5 animate-in fade-in duration-200">
            <div className="relative w-full max-w-[300px] bg-white rounded-3xl p-5 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-2.5">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-xs font-bold text-neutral-800">
                Kosongkan Keranjang?
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1">
                Semua item di keranjang belanja Anda akan dihapus.
              </p>
              <div className="mt-4 flex gap-2 w-full">
                <button
                  onClick={() => setShowConfirmClear(false)}
                  className="flex-1 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-xl"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    clearCart();
                    setShowConfirmClear(false);
                  }}
                  className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* POPUP: Konfirmasi Hapus Satu Item */}
        {/* ========================================================================= */}
        {deletingItemId && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="px-5 pt-5 pb-3 text-center">
                <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
                  <Trash2 className="w-5 h-5 text-red-500" />
                </div>
                <h3 className="text-sm font-bold text-neutral-900">Hapus</h3>
                <p className="text-[11px] text-neutral-500 mt-1.5 leading-relaxed">
                  Apa anda ingin menghapus pesanan ini?
                </p>
              </div>
              <div className="flex border-t border-neutral-100">
                <button
                  onClick={() => setDeletingItemId(null)}
                  className="flex-1 py-3 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 transition-colors border-r border-neutral-100"
                >
                  Tidak
                </button>
                <button
                  onClick={() => {
                    removeFromCart(deletingItemId);
                    setDeletingItemId(null);
                  }}
                  className="flex-1 py-3 text-xs font-bold text-white bg-[#086358] hover:bg-[#064e45] transition-colors"
                >
                  Iya
                </button>
              </div>
            </div>
          </div>
        )}

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
      </main>
    </div>
  );
}

