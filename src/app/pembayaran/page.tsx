"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  Upload,
  Camera,
  X,
  CheckCircle2,
  AlertCircle,
  Building,
  Wallet,
  CreditCard,
  Minus,
  Plus,
  Pencil,
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart, CartItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

// Master Rekening & Virtual Account per Bank
interface BankInfo {
  id: string;
  name: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  type: "VA" | "Transfer" | "E-Wallet" | "Cash";
  logoText: string;
  logoBg: string;
  logoColor: string;
}

const BANK_DATA: Record<string, BankInfo> = {
  "BCA Virtual Account": {
    id: "bca",
    name: "BCA Virtual Account",
    bankName: "Bank Central Asia",
    accountNumber: "427-202-285-5",
    accountHolder: "PT PIJATIN INDONESIA",
    type: "VA",
    logoText: "BCA",
    logoBg: "bg-[#005EAA]/10",
    logoColor: "text-[#005EAA]",
  },
  "Mandiri Virtual Account": {
    id: "mandiri",
    name: "Mandiri Virtual Account",
    bankName: "Bank Mandiri",
    accountNumber: "889-081-234-567",
    accountHolder: "PT PIJATIN INDONESIA",
    type: "VA",
    logoText: "mandiri",
    logoBg: "bg-[#003D79]/10",
    logoColor: "text-[#003D79]",
  },
  "BNI Virtual Account": {
    id: "bni",
    name: "BNI Virtual Account",
    bankName: "Bank Negara Indonesia",
    accountNumber: "988-123-456-789",
    accountHolder: "PT PIJATIN INDONESIA",
    type: "VA",
    logoText: "BNI",
    logoBg: "bg-[#E05A2B]/10",
    logoColor: "text-[#E05A2B]",
  },
  "BRI Virtual Account": {
    id: "bri",
    name: "BRI Virtual Account",
    bankName: "Bank Rakyat Indonesia",
    accountNumber: "128-456-789-012",
    accountHolder: "PT PIJATIN INDONESIA",
    type: "VA",
    logoText: "BRI",
    logoBg: "bg-[#00529C]/10",
    logoColor: "text-[#00529C]",
  },
  "BSI Virtual Account": {
    id: "bsi",
    name: "BSI Virtual Account",
    bankName: "Bank Syariah Indonesia",
    accountNumber: "711-234-567-890",
    accountHolder: "PT PIJATIN INDONESIA",
    type: "VA",
    logoText: "BSI",
    logoBg: "bg-[#00A39D]/10",
    logoColor: "text-[#00A39D]",
  },
  "CIMB Niaga Virtual Account": {
    id: "cimb",
    name: "CIMB Niaga Virtual Account",
    bankName: "CIMB Niaga",
    accountNumber: "512-987-654-321",
    accountHolder: "PT PIJATIN INDONESIA",
    type: "VA",
    logoText: "CIMB",
    logoBg: "bg-[#ED1B2D]/10",
    logoColor: "text-[#ED1B2D]",
  },
  "Permata Virtual Account": {
    id: "permata",
    name: "Permata Virtual Account",
    bankName: "Permata Bank",
    accountNumber: "898-345-678-901",
    accountHolder: "PT PIJATIN INDONESIA",
    type: "VA",
    logoText: "Permata",
    logoBg: "bg-[#009B4D]/10",
    logoColor: "text-[#009B4D]",
  },
  "QRIS / GoPay / OVO": {
    id: "qris",
    name: "QRIS / GoPay / OVO",
    bankName: "QRIS Nasional",
    accountNumber: "NMID: ID1020304050607",
    accountHolder: "PIJATIN REKSA NUSANTARA",
    type: "E-Wallet",
    logoText: "QRIS",
    logoBg: "bg-red-500/10",
    logoColor: "text-red-600",
  },
  "ShopeePay": {
    id: "shopeepay",
    name: "ShopeePay",
    bankName: "ShopeePay",
    accountNumber: "0857-4951-8867",
    accountHolder: "PIJATIN OFFICIAL",
    type: "E-Wallet",
    logoText: "Shopee",
    logoBg: "bg-[#EE4D2D]/10",
    logoColor: "text-[#EE4D2D]",
  },
  "DANA": {
    id: "dana",
    name: "DANA",
    bankName: "DANA Dompet Digital",
    accountNumber: "0857-4951-8867",
    accountHolder: "PIJATIN OFFICIAL",
    type: "E-Wallet",
    logoText: "DANA",
    logoBg: "bg-[#118EEA]/10",
    logoColor: "text-[#118EEA]",
  },
  "Tunai (Bayar di Tempat)": {
    id: "tunai",
    name: "Tunai (Bayar di Tempat)",
    bankName: "Cash on Delivery",
    accountNumber: "BAYAR LANGSUNG",
    accountHolder: "Terapis di Tempat",
    type: "Cash",
    logoText: "CASH",
    logoBg: "bg-emerald-500/10",
    logoColor: "text-emerald-700",
  },
};

const PAYMENT_OPTIONS = [
  { id: "bca", name: "BCA Virtual Account", icon: Building },
  { id: "mandiri", name: "Mandiri Virtual Account", icon: Building },
  { id: "bni", name: "BNI Virtual Account", icon: Building },
  { id: "bri", name: "BRI Virtual Account", icon: Building },
  { id: "bsi", name: "BSI Virtual Account", icon: Building },
  { id: "cimb", name: "CIMB Niaga Virtual Account", icon: Building },
  { id: "permata", name: "Permata Virtual Account", icon: Building },
  { id: "qris", name: "QRIS / GoPay / OVO", icon: Wallet },
  { id: "shopeepay", name: "ShopeePay", icon: Wallet },
  { id: "dana", name: "DANA", icon: Wallet },
  { id: "tunai", name: "Tunai (Bayar di Tempat)", icon: CreditCard },
];

function PembayaranContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, addresses } = useAuth();
  const { cartItems, orders, createOrder, clearCart, updateOrderPayment, updateQuantity } = useCart();

  // State: "checkout" (Pilih Layanan & Metode Bank) -> "nota" (Selesai CO, Tampilkan Rekening & Bukti Transfer)
  const [currentStep, setCurrentStep] = useState<"checkout" | "nota">("checkout");

  // Payment method
  const [isPaymentDropdownOpen, setIsPaymentDropdownOpen] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("BCA Virtual Account");
  const currentBank = BANK_DATA[selectedPaymentMethod] || BANK_DATA["BCA Virtual Account"];

  // Customer & Address Info
  const primaryAddress = addresses.find((a) => a.isPrimary) || addresses[0];
  const customerName = user?.name || "Matt Shadows";
  const [displayOrderId, setDisplayOrderId] = useState("A7X1999");

  // Snapshot item yang di-checkout agar tidak hilang saat cart dibersihkan
  const [checkoutSnapshot, setCheckoutSnapshot] = useState<CartItem[] | null>(null);
  // Override qty lokal jika sedang di mode demo/preview tanpa item di cart
  const [qtyOverrides, setQtyOverrides] = useState<Record<string, number>>({});

  const handleAdjustItemQty = (item: CartItem, delta: number) => {
    const nextQty = item.quantity + delta;
    if (nextQty < 1) return;
    const inCart = cartItems.some((c) => c.id === item.id);
    if (inCart && !checkoutSnapshot) {
      updateQuantity(item.id, delta);
    } else if (checkoutSnapshot) {
      setCheckoutSnapshot((prev) =>
        prev ? prev.map((c) => (c.id === item.id ? { ...c, quantity: nextQty } : c)) : prev
      );
    } else {
      setQtyOverrides((prev) => ({ ...prev, [item.id]: nextQty }));
    }
  };

  // Read initial step and orderId from query param if available
  useEffect(() => {
    const stepParam = searchParams.get("step");
    if (stepParam === "nota") {
      setCurrentStep("nota");
    }
    const orderIdParam = searchParams.get("orderId");
    if (orderIdParam) {
      setDisplayOrderId(orderIdParam);
    } else {
      setDisplayOrderId(`A7X${Math.floor(1000 + Math.random() * 9000)}`);
    }
  }, [searchParams]);

  // Cari apakah ada pesanan yang tersimpan di context sesuai ID dari URL (hanya jika eksplisit orderId ada di URL)
  const orderIdFromUrl = searchParams.get("orderId");
  const matchedOrder = orderIdFromUrl
    ? orders.find((o) => o.id === orderIdFromUrl)
    : undefined;

  // Jika matchedOrder ada dan punya metode pembayaran, sinkronkan
  useEffect(() => {
    if (matchedOrder?.paymentMethod && BANK_DATA[matchedOrder.paymentMethod]) {
      setSelectedPaymentMethod(matchedOrder.paymentMethod);
    }
  }, [matchedOrder]);

  const addressText = matchedOrder?.address
    ? matchedOrder.address
    : primaryAddress
    ? `${primaryAddress.detail}, ${primaryAddress.kecamatan}, ${primaryAddress.kabupaten}`
    : "";

  // Prioritas penentuan item aktif yang sedang di-checkout/dibayar:
  // 1. Dari matchedOrder (jika sudah ada pesanan tersimpan di history/context)
  // 2. Dari checkoutSnapshot (jika baru saja klik "Bayar Sekarang" di halaman ini)
  // 3. Dari cartItems yang sedang selected
  // 4. Dari seluruh cartItems
  // 5. Fallback demo items hanya jika cart & order benar-benar kosong
  const rawActiveItems: CartItem[] = matchedOrder && matchedOrder.items && matchedOrder.items.length > 0
    ? matchedOrder.items.map((oi, idx) => ({
        id: `order-item-${idx}`,
        serviceId: oi.serviceId || String(idx + 1),
        title: oi.title,
        therapistGender: oi.therapistGender || matchedOrder.therapistGender || "Perempuan",
        duration: oi.duration || "60 menit",
        durationMinutes: oi.durationMinutes || 60,
        addons: oi.addons || [],
        addonsDurationMinutes: oi.addonsDurationMinutes || (oi.addons?.length ? 24 : 0),
        addonsPrice: oi.addonsPrice,
        price: oi.price,
        basePrice: oi.basePrice,
        formattedPrice: `Rp${oi.price.toLocaleString("id-ID")}`,
        quantity: oi.qty || 1,
        imageUrl: oi.imageUrl || matchedOrder.imgUrl || "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
        selected: true,
        date: matchedOrder.date,
        time: matchedOrder.time,
      }))
    : checkoutSnapshot && checkoutSnapshot.length > 0
    ? checkoutSnapshot
    : cartItems.filter((i) => i.selected).length > 0
    ? cartItems.filter((i) => i.selected)
    : cartItems.length > 0
    ? cartItems
    : [
        {
          id: "demo-1",
          serviceId: "1",
          title: "Full Body Massage",
          therapistGender: "Laki-Laki" as const,
          duration: "60 menit",
          durationMinutes: 60,
          addons: ["Kerokan", "Lulur"],
          addonsDurationMinutes: 24,
          price: 150000,
          formattedPrice: "Rp150.000",
          quantity: 1,
          imageUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
          selected: true,
          date: "12-10-2025",
          time: "09.00 - Selesai",
        },
        {
          id: "demo-2",
          serviceId: "2",
          title: "Hot Stone Massage",
          therapistGender: "Perempuan" as const,
          duration: "60 menit",
          durationMinutes: 60,
          addons: ["Refleksi"],
          addonsDurationMinutes: 24,
          price: 200000,
          formattedPrice: "Rp200.000",
          quantity: 1,
          imageUrl: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80",
          selected: true,
          date: "12-10-2025",
          time: "09.00 - Selesai",
        },
      ];

  const activeItems: CartItem[] = rawActiveItems.map((item) =>
    qtyOverrides[item.id] !== undefined ? { ...item, quantity: qtyOverrides[item.id] } : item
  );

  const scheduleDate = matchedOrder?.date || activeItems[0]?.date || "12-10-2025";
  const scheduleTime = matchedOrder?.time || activeItems[0]?.time || "09.00 - Selesai";

  // grandTotal = harga aktual dari order atau total item yang sedang di-checkout
  const grandTotal = matchedOrder?.price
    ? matchedOrder.price
    : activeItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Cek apakah ada addonsPrice terpisah untuk rincian harga
  const hasDistinctAddons = activeItems.some((i) => (i.addonsPrice ?? 0) > 0);
  const addonsTotal = activeItems.reduce(
    (sum, item) => sum + ((item.addonsPrice ?? 0) * item.quantity),
    0
  );

  // Hitung jumlah terapis berdasarkan gender
  const lakiCount = activeItems.filter((i) => i.therapistGender === "Laki-Laki").reduce((sum, i) => sum + i.quantity, 0);
  const perempuanCount = activeItems.filter((i) => i.therapistGender === "Perempuan").reduce((sum, i) => sum + i.quantity, 0);
  // Total layanan tambahan (addons) dari semua item
  const totalAddons = activeItems.reduce((sum, item) => sum + (item.addons?.length ?? 0) * item.quantity, 0);

  // Countdown timer 24 jam
  const [secondsLeft, setSecondsLeft] = useState(23 * 3600 + 59 * 60 + 45);
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  // Copy to clipboard
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(currentBank.accountNumber.replace(/-/g, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [showAddressRequiredModal, setShowAddressRequiredModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setUploadError("Format file harus JPG, JPEG, PNG, atau WEBP");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Ukuran file tidak boleh melebihi 5MB");
      return;
    }

    setUploadError("");
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  // Selesai Checkout (CO) -> Lanjut ke Halaman Nota
  const handleSelesaiCheckout = () => {
    if (!addressText.trim()) {
      setShowAddressRequiredModal(true);
      return;
    }

    if (activeItems.length === 0) return;

    // Simpan snapshot item agar tidak hilang saat cart dibersihkan
    setCheckoutSnapshot([...activeItems]);

    // Simpan pesanan ke context dengan status Menunggu Verifikasi sebelum bukti diupload
    const isCash = currentBank.type === "Cash";
    const newOrder = createOrder({
      items: activeItems,
      address: addressText,
      paymentMethod: selectedPaymentMethod,
      date: scheduleDate,
      time: scheduleTime,
      orderId: displayOrderId,
      status: isCash ? "Menunggu" : "Menunggu Verifikasi",
      paymentStatus: isCash ? "Bayar di Tempat" : "Belum Lunas",
    });

    if (newOrder?.id) {
      setDisplayOrderId(newOrder.id);
    }

    // Pindah ke step Halaman Nota
    setCurrentStep("nota");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Kirim Bukti Transfer & Simpan ke Database
  const handleKirimBuktiPembayaran = async () => {
    if (currentBank.type !== "Cash" && !selectedFile) {
      setUploadError("Silakan upload foto atau file bukti transfer terlebih dahulu!");
      return;
    }

    setIsUploading(true);
    setUploadError("");

    try {
      let uploadedFileUrl: string | null = null;

      // 1. Upload file if selected
      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploadJson = await uploadRes.json();

        if (!uploadJson.success) {
          throw new Error(uploadJson.message || "Gagal mengunggah foto bukti");
        }
        uploadedFileUrl = uploadJson.url;
      }

      // 2. Simpan atau perbarui pesanan di Context/LocalStorage:
      // Setelah upload bukti transfer dikirim, pembayaran diverifikasi otomatis -> Status berubah jadi Lunas / Diproses (Dijadwalkan)
      const isCash = currentBank.type === "Cash";
      const finalOrderStatus: "Menunggu" = "Menunggu";
      const finalPaymentStatus = isCash ? "Bayar di Tempat" : "Lunas";

      if (matchedOrder) {
        updateOrderPayment(matchedOrder.id, {
          proofUrl: uploadedFileUrl || undefined,
          paymentStatus: finalPaymentStatus,
          status: finalOrderStatus,
        });
      } else {
        createOrder({
          items: activeItems,
          address: addressText,
          paymentMethod: selectedPaymentMethod,
          date: scheduleDate,
          time: scheduleTime,
          orderId: displayOrderId,
          customerName: customerName,
          status: finalOrderStatus,
          paymentStatus: finalPaymentStatus,
          proofUrl: uploadedFileUrl || undefined,
        });
      }

      // 3. Sinkronkan ke API/database backend jika MySQL aktif
      try {
        const orderPayload = {
          id: displayOrderId,
          userId: user?.id || null,
          customerName: customerName,
          therapistName: `Terapis ${activeItems[0]?.therapistGender === "Laki-Laki" ? "Budi" : "Mita"}`,
          therapistGender: activeItems[0]?.therapistGender || "Perempuan",
          status: finalOrderStatus,
          totalAmount: grandTotal,
          paymentMethod: selectedPaymentMethod,
          paymentStatus: finalPaymentStatus,
          accountNumber: currentBank.accountNumber,
          accountHolder: currentBank.accountHolder,
          proofUrl: uploadedFileUrl,
          date: scheduleDate,
          time: scheduleTime,
          address: addressText,
          notes: `Pembayaran via ${selectedPaymentMethod}`,
          items: activeItems.map((item) => ({
            serviceId: item.serviceId,
            title: item.title,
            therapistGender: item.therapistGender,
            duration: item.duration,
            durationMinutes: item.durationMinutes,
            addons: item.addons,
            addonsDurationMinutes: item.addonsDurationMinutes,
            price: item.price,
            quantity: item.quantity,
            imageUrl: item.imageUrl,
          })),
        };

        await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(orderPayload),
        });
      } catch (dbErr) {
        console.warn("MySQL sync optional fallback:", dbErr);
      }

      clearCart();

      // Pemicu Notifikasi Dua Arah: Pembayaran Berhasil & Pesanan Masuk
      try {
        const { pushNotificationEvent } = await import("@/lib/notificationStore");
        // Notifikasi untuk Customer
        pushNotificationEvent({
          orderId: displayOrderId,
          title: "Pembayaran Berhasil Dikonfirmasi",
          message: `Pembayaran sebesar Rp${grandTotal.toLocaleString("id-ID")} untuk pesanan ${displayOrderId} telah diterima. Kami sedang mencari dan mempersiapkan mitra terapis terbaik untuk Anda.`,
          type: "pembayaran",
          target: "customer",
        });

        // Notifikasi untuk Mitra Terapis
        pushNotificationEvent({
          orderId: displayOrderId,
          title: "Pesanan Baru Tersedia!",
          message: `${customerName} memesan layanan ${activeItems[0]?.title || "Pijat"}. Segera buka dan ambil pesanan untuk melayani klien.`,
          type: "pesanan_baru",
          target: "therapist",
        });
      } catch (e) {
        console.error("Gagal mengirim notif pembayaran:", e);
      }

      setShowSuccessModal(true);
    } catch (err: any) {
      console.error("Payment error:", err);
      setUploadError(err.message || "Terjadi kesalahan saat memproses pesanan");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Device Frame */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-[#F8F9FA] text-neutral-800 select-none">
        
        {/* Top Dark Teal Header */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          <div className="pt-2 pb-3.5 px-4 flex items-center">
            <button
              onClick={() => {
                if (currentStep === "nota") {
                  setCurrentStep("checkout");
                } else {
                  router.back();
                }
              }}
              className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>
            <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
              {currentStep === "checkout" ? "Checkout Pembayaran" : "Pembayaran"}
            </h1>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* STEP 1: HALAMAN CHECKOUT (Pilih Alamat, Jadwal, Layanan & Bank)           */}
        {/* ========================================================================= */}
        {currentStep === "checkout" && (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 pb-24 no-scrollbar">
              {/* CARD 1: Customer Info, Address & Schedule */}
              <div className="bg-white rounded-2xl p-4 shadow-xs border border-neutral-100/80">
                <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                  <span className="text-xs font-bold text-neutral-900">{customerName}</span>
                  <span className="text-[11px] font-bold text-neutral-900">ID Pesanan {displayOrderId}</span>
                </div>

                <div className="py-2.5 border-b border-neutral-100">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-neutral-900 block mb-1">Alamat Utama</span>
                    <Link href="/alamat" className="text-neutral-400 hover:text-[#086358] p-0.5">
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                  {addressText ? (
                    <p className="text-[10px] text-neutral-600 leading-relaxed pr-2">{addressText}</p>
                  ) : (
                    <Link
                      href="/alamat"
                      className="text-[10.5px] font-semibold text-red-600 hover:underline block"
                    >
                      Alamat belum diisi. Ketuk di sini untuk mengisi alamat →
                    </Link>
                  )}
                </div>

                <div className="pt-2.5">
                  <span className="text-[11px] font-bold text-neutral-900 block mb-1.5">Jadwal</span>
                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between items-center text-neutral-700">
                      <span className="text-neutral-500 text-[10px]">Tanggal</span>
                      <span className="font-semibold text-[10.5px] text-neutral-800">{scheduleDate}</span>
                    </div>
                    <div className="flex justify-between items-center text-neutral-700">
                      <span className="text-neutral-500 text-[10px]">Waktu</span>
                      <span className="font-semibold text-[10.5px] text-neutral-800">{scheduleTime}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 2: Layanan */}
              <div className="bg-white rounded-2xl p-4 shadow-xs border border-neutral-100/80">
                <span className="text-xs font-bold text-neutral-900 block mb-2.5">Layanan</span>
                <div className="divide-y divide-neutral-200/70">
                  {activeItems.map((item) => (
                    <div key={item.id} className="py-3 first:pt-0 last:pb-0 space-y-2">
                      {/* Baris Nama Layanan & Durasi */}
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-[11px] font-medium text-neutral-900 leading-snug">
                          {item.title} - {item.duration || "60 Menit"}
                        </span>
                        <span className="text-[10px] text-neutral-500 shrink-0">
                          {item.durationMinutes ? `${item.durationMinutes} menit` : item.duration || "60 menit"}
                        </span>
                      </div>

                      {/* Baris Layanan Tambahan (Add-ons) & Durasi Tambahan */}
                      {item.addons && item.addons.length > 0 && (
                        <div className="flex justify-between items-center gap-2 text-[10px] text-neutral-600">
                          <div className="leading-relaxed">
                            {item.addons.map((addon, idx) => (
                              <div key={idx}>
                                {addon}{idx < (item.addons?.length || 0) - 1 ? "," : ""}
                              </div>
                            ))}
                          </div>
                          {item.addonsDurationMinutes ? (
                            <span className="text-[10px] text-neutral-500 shrink-0">
                              {item.addonsDurationMinutes} menit
                            </span>
                          ) : null}
                        </div>
                      )}

                      {/* Baris Aksi: Tombol Ubah & Kontrol Qty (-) qty (+) */}
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => router.push("/keranjang")}
                          className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border border-neutral-600 text-[10px] font-medium text-neutral-800 hover:bg-neutral-50 active:scale-95 transition-all cursor-pointer"
                        >
                          <Pencil className="w-2.5 h-2.5 stroke-[2]" />
                          <span>Ubah</span>
                        </button>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleAdjustItemQty(item, -1)}
                            disabled={item.quantity <= 1}
                            aria-label="Kurangi jumlah"
                            className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                              item.quantity <= 1
                                ? "border-neutral-300 text-neutral-300 cursor-not-allowed"
                                : "border-neutral-800 text-neutral-800 hover:bg-neutral-100 active:scale-90 cursor-pointer"
                            }`}
                          >
                            <Minus className="w-3 h-3 stroke-[2.2]" />
                          </button>
                          <span className="text-[11px] font-semibold text-neutral-900 min-w-[14px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdjustItemQty(item, 1)}
                            aria-label="Tambah jumlah"
                            className="w-5 h-5 rounded-full border border-neutral-800 text-neutral-800 flex items-center justify-center hover:bg-neutral-100 active:scale-90 transition-all cursor-pointer"
                          >
                            <Plus className="w-3 h-3 stroke-[2.2]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CARD 3: Detail Harga */}
              <div className="bg-white rounded-2xl p-4 shadow-xs border border-neutral-100/80">
                <span className="text-xs font-bold text-neutral-900 block mb-2">Detail Harga</span>
                <div className="space-y-1.5 text-[11px]">
                  {activeItems.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-neutral-700">
                      <span className="text-[10.5px]">{item.title}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-neutral-400 font-medium">x{item.quantity}</span>
                        <span className="font-semibold text-[10.5px] text-neutral-800 min-w-[75px] text-right">
                          Rp. {(item.price * item.quantity).toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div className="pt-2 mt-2 border-t border-neutral-100 flex justify-between items-center text-neutral-900">
                    <span className="text-xs font-bold">Total Harga</span>
                    <span className="text-xs font-bold text-neutral-900">
                      Rp. {grandTotal.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
              </div>

              {/* CARD 4: Pilih Metode Pembayaran (Dropdown Lengkap) */}
              <div className="bg-white rounded-2xl p-3.5 shadow-xs border border-neutral-100/80">
                <button
                  type="button"
                  onClick={() => setIsPaymentDropdownOpen(!isPaymentDropdownOpen)}
                  className="w-full flex items-center justify-between text-left cursor-pointer"
                >
                  <div>
                    <span className="text-xs font-bold text-neutral-900 block">Pilih Metode pembayaran</span>
                    <span className="text-[10.5px] text-[#086358] font-bold mt-0.5 block flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold ${currentBank.logoBg} ${currentBank.logoColor}`}>
                        {currentBank.logoText}
                      </span>
                      {selectedPaymentMethod}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
                      isPaymentDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isPaymentDropdownOpen && (
                  <div className="mt-3 pt-3 border-t border-neutral-100 space-y-1.5 max-h-56 overflow-y-auto">
                    {PAYMENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSelectedPaymentMethod(opt.name);
                          setIsPaymentDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-xs transition-colors cursor-pointer ${
                          selectedPaymentMethod === opt.name
                            ? "bg-teal-50 text-[#086358] font-bold"
                            : "text-neutral-700 hover:bg-neutral-50 font-normal"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <opt.icon className="w-3.5 h-3.5 text-neutral-500" />
                          <span>{opt.name}</span>
                        </div>
                        {selectedPaymentMethod === opt.name && (
                          <div className="w-2 h-2 rounded-full bg-[#086358]" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Floating Bar: Batal & Selanjutnya */}
            <div className="absolute bottom-0 inset-x-0 bg-white border-t border-neutral-100 px-6 py-3.5 flex items-center justify-center gap-3 z-20 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 py-2.5 bg-white border border-[#086358] hover:bg-teal-50 active:scale-95 text-[#086358] text-xs font-semibold rounded-full transition-all cursor-pointer"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleSelesaiCheckout}
                className="flex-1 py-2.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-semibold rounded-full transition-all shadow-sm cursor-pointer"
              >
                Selanjutnya
              </button>
            </div>
          </>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: HALAMAN NOTA PEMBAYARAN & UPLOAD BUKTI (SETELAH SELESAI CO)       */}
        {/* ========================================================================= */}
        {currentStep === "nota" && (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 pb-28 no-scrollbar">
              
              {/* CARD 1: Sisa Waktu Pembayaran (Banner Hijau Teal) */}
              <div className="bg-[#086358] rounded-2xl p-4 text-white text-center shadow-xs">
                <span className="text-[11px] font-medium tracking-wide opacity-90 block mb-2">
                  Sisa Waktu pembayaran
                </span>

                <div className="flex items-center justify-center gap-6 my-1">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold tracking-tight">
                      {String(hours).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] opacity-80 mt-0.5">Jam</span>
                  </div>
                  <span className="text-xl font-bold opacity-60 -mt-3">:</span>
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold tracking-tight">
                      {String(minutes).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] opacity-80 mt-0.5">Menit</span>
                  </div>
                  <span className="text-xl font-bold opacity-60 -mt-3">:</span>
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold tracking-tight">
                      {String(seconds).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] opacity-80 mt-0.5">Detik</span>
                  </div>
                </div>

                <p className="text-[10px] opacity-85 mt-2">
                  Selesaikan pembayaran sebelum durasi habis.
                </p>
              </div>

              {/* CARD 2: Pilihan Bank & No Rekening Aktif */}
              <div className="bg-white rounded-2xl p-4 shadow-xs border border-neutral-100/80">
                <div className="pt-1 text-center">
                  <div className="flex items-center justify-center gap-1.5 mb-1.5">
                    <span className={`px-2 py-0.5 rounded font-extrabold text-xs ${currentBank.logoBg} ${currentBank.logoColor}`}>
                      {currentBank.logoText}
                    </span>
                    <span className="text-xs font-bold text-neutral-800">
                      {currentBank.name}
                    </span>
                  </div>

                  <span className="text-[11px] text-neutral-500 font-medium block mb-1">
                    {currentBank.type === "Cash" ? "Metode Pembayaran :" : "No. Rekening :"}
                  </span>

                  <div className="flex items-center justify-center gap-2 my-1">
                    <span className="text-lg font-extrabold text-[#086358] tracking-wider">
                      {currentBank.accountNumber}
                    </span>
                    {currentBank.type !== "Cash" && (
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="p-1.5 text-neutral-500 hover:text-[#086358] active:scale-90 transition-all rounded-lg hover:bg-neutral-100 cursor-pointer"
                        title="Salin nomor rekening"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
                        ) : (
                          <Copy className="w-4 h-4 stroke-[2]" />
                        )}
                      </button>
                    )}
                  </div>

                  <span className="text-[10px] text-neutral-400 block mt-0.5">
                    a.n {currentBank.accountHolder}
                  </span>

                  {copied && (
                    <span className="inline-block mt-1.5 text-[9.5px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full animate-in fade-in">
                      Nomor berhasil disalin!
                    </span>
                  )}
                </div>
              </div>

              {/* CARD 3: Rincian Lengkap Nota Sesuai Mockup */}
              <div className="bg-white rounded-2xl p-4 shadow-xs border border-neutral-100/80 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                  <span className="text-xs font-bold text-neutral-900">{customerName}</span>
                  <span className="text-[11px] font-bold text-neutral-900">ID Pesanan {displayOrderId}</span>
                </div>

                <div className="pb-2 border-b border-neutral-100">
                  <span className="text-[11px] font-bold text-neutral-900 block mb-1">Alamat Utama</span>
                  <p className="text-[10px] text-neutral-600 leading-relaxed">{addressText}</p>
                </div>

                <div className="pb-2 border-b border-neutral-100">
                  <span className="text-[11px] font-bold text-neutral-900 block mb-1.5">Jadwal</span>
                  <div className="space-y-1 text-[10.5px]">
                    <div className="flex justify-between items-center text-neutral-700">
                      <span className="text-neutral-500 text-[10px]">Tanggal</span>
                      <span className="font-semibold text-neutral-800">{scheduleDate}</span>
                    </div>
                    <div className="flex justify-between items-center text-neutral-700">
                      <span className="text-neutral-500 text-[10px]">Waktu</span>
                      <span className="font-semibold text-neutral-800">{scheduleTime}</span>
                    </div>
                  </div>
                </div>

                <div className="pb-2 border-b border-neutral-100">
                  <span className="text-[11px] font-bold text-neutral-900 block mb-1.5">Layanan</span>
                  <div className="space-y-1.5 text-[10.5px]">
                    {activeItems.map((item, idx) => (
                      <React.Fragment key={item.id || idx}>
                        <div className="flex justify-between items-center text-neutral-700">
                          <span className="font-medium text-neutral-800">{item.title}</span>
                          <span className="text-neutral-500 text-[10px]">{item.duration || "60 menit"}</span>
                        </div>
                        {item.addons && item.addons.length > 0 && (
                          <div className="flex justify-between items-center text-neutral-500 text-[10px] pl-2">
                            <span>{item.addons.join(", ")}</span>
                            <span>{item.addonsDurationMinutes || 24} menit</span>
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="pb-2 border-b border-neutral-100">
                  <span className="text-[11px] font-bold text-neutral-900 block mb-1.5">Detail Pemesan</span>
                  <div className="space-y-1 text-[10.5px]">
                    <div className="flex justify-between items-center text-neutral-700">
                      <span className="text-neutral-500 text-[10px]">Pemesan</span>
                      <span className="font-semibold text-neutral-800">{customerName}</span>
                    </div>
                    {lakiCount > 0 && (
                      <div className="flex justify-between items-center text-neutral-700">
                        <span className="text-neutral-500 text-[10px]">Terapis Laki-laki</span>
                        <span className="font-semibold text-neutral-800">({lakiCount}) Terapis</span>
                      </div>
                    )}
                    {perempuanCount > 0 && (
                      <div className="flex justify-between items-center text-neutral-700">
                        <span className="text-neutral-500 text-[10px]">Terapis Perempuan</span>
                        <span className="font-semibold text-neutral-800">({perempuanCount}) Terapis</span>
                      </div>
                    )}
                    {totalAddons > 0 && (
                      <div className="flex justify-between items-center text-neutral-700">
                        <span className="text-neutral-500 text-[10px]">Layanan Tambahan</span>
                        <span className="font-semibold text-neutral-800">({totalAddons}) Layanan</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-neutral-900 block mb-1.5">Detail Harga</span>
                  <div className="space-y-1 text-[10.5px]">
                    {activeItems.map((item, idx) => {
                      const itemBasePrice = hasDistinctAddons
                        ? (item.basePrice ?? (item.price - (item.addonsPrice ?? 0)))
                        : item.price;
                      return (
                        <div key={item.id || idx} className="flex justify-between items-center text-neutral-700">
                          <span className="text-neutral-600">{item.title}</span>
                          <span className="font-semibold text-neutral-800">
                            x{item.quantity} Rp. {(itemBasePrice * item.quantity).toLocaleString("id-ID")}
                          </span>
                        </div>
                      );
                    })}

                    {hasDistinctAddons && addonsTotal > 0 && (
                      <div className="flex justify-between items-center text-neutral-700">
                        <span className="text-neutral-600">Layanan Tambahan</span>
                        <span className="font-semibold text-neutral-800">
                          x1 Rp. {addonsTotal.toLocaleString("id-ID")}
                        </span>
                      </div>
                    )}

                    <div className="pt-2 mt-2 border-t border-neutral-100 flex justify-between items-center">
                      <span className="text-xs font-bold text-neutral-900">Total Harga</span>
                      <span className="text-xs font-extrabold text-neutral-900">
                        Rp. {grandTotal.toLocaleString("id-ID")}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pt-1 text-[10px]">
                      <span className="text-neutral-500">Status Pembayaran</span>
                      <span className="text-red-500 font-bold">Belum Lunas</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 4: Instruksi & Contoh Struk */}
              <div className="bg-white rounded-2xl p-4 shadow-xs border border-neutral-100/80 text-center">
                <span className="text-[11px] font-bold text-neutral-900 block mb-1">
                  Perhatian:
                </span>
                <p className="text-[10px] text-neutral-600 leading-relaxed max-w-[280px] mx-auto mb-3">
                  Kami harap anda melakukan pengiriman tanda bukti pembayaran transfer pada kami sebagai bukti pendukung
                </p>

                <span className="text-[10.5px] font-bold text-neutral-800 block text-left mb-2">
                  Contoh Struk:
                </span>

                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="w-28 h-36 rounded-xl border border-neutral-200 overflow-hidden shadow-2xs bg-neutral-50 flex flex-col">
                    <div className="bg-[#005EAA] text-white text-[8px] font-bold py-0.5 text-center">
                      BCA Mobile
                    </div>
                    <div className="p-1.5 text-[7px] text-neutral-600 space-y-1 text-left flex-1 font-mono">
                      <p className="font-bold text-neutral-800">M-TRANSFER</p>
                      <p>BERHASIL</p>
                      <p>12/10/2025 09:12</p>
                      <p>KE: {currentBank.accountNumber}</p>
                      <p>{currentBank.accountHolder}</p>
                      <p className="font-bold text-[#086358] pt-1">RP {grandTotal.toLocaleString("id-ID")}</p>
                    </div>
                  </div>

                  <div className="w-28 h-36 rounded-xl border border-neutral-200 overflow-hidden shadow-2xs bg-neutral-50 flex flex-col">
                    <div className="bg-neutral-800 text-white text-[8px] font-bold py-0.5 text-center">
                      STRUK ATM
                    </div>
                    <div className="p-1.5 text-[7px] text-neutral-600 space-y-1 text-left flex-1 font-mono bg-[#f4f7f6]">
                      <p className="font-bold text-neutral-800 text-center">{currentBank.bankName.toUpperCase()}</p>
                      <p>TGL: 12-10-2025</p>
                      <p>NO TRF: 981245</p>
                      <p>KE: PIJATIN</p>
                      <p>JUMLAH: RP {grandTotal.toLocaleString("id-ID")}</p>
                      <p className="text-center font-bold text-emerald-700 pt-1">SUKSES</p>
                    </div>
                  </div>
                </div>

                <ul className="text-left text-[9.5px] text-neutral-600 space-y-1.5 list-disc list-inside bg-neutral-50 p-2.5 rounded-xl border border-neutral-100">
                  <li>Perhatikan kualitas cahaya foto yang anda unggah</li>
                  <li>Perhatikan kualitas hasil foto pengambilan</li>
                  <li>Pastikan nominal sesuai dengan pembayaran anda agar segera kami proses</li>
                </ul>

                {previewUrl && (
                  <div className="mt-3 p-2 rounded-xl bg-teal-50/60 border border-teal-200/80 flex items-center justify-between">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <img
                        src={previewUrl}
                        alt="Preview Struk"
                        className="w-12 h-12 object-cover rounded-lg border border-teal-200 shrink-0"
                      />
                      <div className="text-left truncate">
                        <span className="text-[10px] font-bold text-neutral-800 block truncate">
                          {selectedFile?.name}
                        </span>
                        <span className="text-[9px] text-emerald-700 font-medium">
                          {(Number(selectedFile?.size || 0) / 1024).toFixed(1)} KB - Siap dikirim
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="p-1 text-neutral-400 hover:text-red-500 rounded-lg hover:bg-white"
                      title="Hapus foto"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {uploadError && (
                  <div className="mt-2 text-left p-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-[10px] flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <div className="grid grid-cols-2 gap-2.5 mt-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="py-2 px-3 border border-[#086358] text-[#086358] hover:bg-[#086358]/5 active:scale-95 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload File
                  </button>

                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="py-2 px-3 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Ambil Foto
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Floating Bar: Kirim Bukti Transfer */}
            <div className="absolute bottom-0 inset-x-0 bg-white border-t border-neutral-100 px-4 py-3 flex items-center justify-between z-20 shadow-[0_-4px_16px_rgba(0,0,0,0.05)]">
              <div>
                <span className="text-[10px] text-neutral-400 block">Total Tagihan</span>
                <span className="text-xs font-bold text-neutral-900">
                  Rp. {grandTotal.toLocaleString("id-ID")}
                </span>
              </div>

              <button
                type="button"
                onClick={handleKirimBuktiPembayaran}
                disabled={isUploading}
                className="px-5 py-2.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {isUploading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Memproses...
                  </>
                ) : (
                  "Kirim Bukti Pembayaran"
                )}
              </button>
            </div>
          </>
        )}

        {/* ========================================================================= */}
        {/* SUCCESS MODAL                                                             */}
        {/* ========================================================================= */}
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-5 animate-in fade-in duration-200">
            <div className="relative w-full max-w-[320px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
              <div className="w-14 h-14 rounded-full bg-teal-50 border-4 border-teal-100 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-8 h-8 text-[#086358]" />
              </div>

              <h3 className="text-sm font-bold text-neutral-800">
                Bukti Pembayaran Terkirim!
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">
                ID Pesanan: <span className="font-bold text-[#086358]">{displayOrderId}</span>
              </p>
              <p className="text-[10px] text-neutral-400 mt-1 leading-relaxed">
                Pesanan dan bukti transfer Anda berhasil disimpan ke database. Tim kami segera memverifikasi dan mengonfirmasi jadwal terapis Anda.
              </p>

              <div className="mt-5 w-full space-y-2">
                <button
                  onClick={() => router.push("/riwayat")}
                  className="w-full py-2.5 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  Lihat Riwayat Pesanan
                </button>
                <button
                  onClick={() => router.push("/")}
                  className="w-full py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Peringatan Alamat Belum Diisi */}
        {showAddressRequiredModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[290px] bg-white rounded-3xl p-6 text-center shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-6 h-6 stroke-[2.2]" />
              </div>
              <h3 className="text-sm font-bold text-neutral-900">
                Alamat Belum Diisi
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1.5 leading-relaxed">
                Alamat pengantaran masih kosong. Silakan tambahkan alamat Anda terlebih dahulu sebelum melanjutkan pembayaran.
              </p>
              <div className="mt-5 w-full space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddressRequiredModal(false);
                    router.push("/alamat");
                  }}
                  className="w-full py-2.5 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  Isi Alamat Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddressRequiredModal(false)}
                  className="w-full py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-xl active:scale-95 transition-all cursor-pointer"
                >
                  Tutup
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

export default function PembayaranPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white text-xs">Memuat...</div>}>
      <PembayaranContent />
    </Suspense>
  );
}
