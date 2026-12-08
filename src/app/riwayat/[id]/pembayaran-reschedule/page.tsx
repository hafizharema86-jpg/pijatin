"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronDown,
  Copy,
  Check,
  X,
  CheckCircle2,
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart, OrderItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

/** Format number to Rp */
function formatRp(n: number) {
  return `Rp. ${Math.round(n).toLocaleString("id-ID")}`;
}

const BANK_OPTIONS = [
  { id: "bca", label: "BCA Bank Transfer", bankName: "BCA", accNum: "427-202-285-5" },
  { id: "bri", label: "BRI Bank Transfer", bankName: "BRI", accNum: "128-456-789-012" },
  { id: "bni", label: "BNI Bank Transfer", bankName: "BNI", accNum: "988-123-456-789" },
  { id: "mandiri", label: "Bank Mandiri Bank Transfer", bankName: "Mandiri", accNum: "889-081-234-567" },
];

function PembayaranRescheduleContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { orders, updateOrderSchedule } = useCart();
  const { user } = useAuth();

  const orderId = params?.id as string;
  const newDate = searchParams?.get("date") || "";
  const newTime = searchParams?.get("time") || "";

  const order: OrderItem | undefined = useMemo(
    () => orders.find((o) => o.id === orderId),
    [orders, orderId]
  );

  // Perhitungan Biaya Reschedule (70% dari harga normal layanan)
  const totalBasePrice = useMemo(() => {
    if (!order || !order.items || order.items.length === 0) {
      return order?.price || 0;
    }
    return order.items.reduce((sum, item) => {
      const base = item.basePrice ?? (item.price - (item.addonsPrice ?? 0));
      return sum + base * item.qty;
    }, 0);
  }, [order]);

  const rescheduleFee = Math.round(totalBasePrice * 0.7);

  // State Step: 1 = Pilih Bank & Konfirmasi, 2 = Transfer & Upload Bukti
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedBank, setSelectedBank] = useState(BANK_OPTIONS[0]);
  const [isBankDropdownOpen, setIsBankDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Countdown Timer 24 jam
  const [timeLeft, setTimeLeft] = useState(23 * 3600 + 59 * 60 + 45);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  // File Upload State
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedBank.accNum.replace(/-/g, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleKirimBukti = () => {
    if (newDate) {
      updateOrderSchedule(orderId, newDate, newTime || order?.time || "09:00");
    }
    setShowSuccessModal(true);
  };

  if (!order) {
    return (
      <div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white text-xs">
        Pesanan tidak ditemukan
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Top Dark Teal Header Bar */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Bar */}
          <div className="pt-2 pb-3.5 px-4 flex items-center">
            <button
              onClick={() => {
                if (step === 2) {
                  setStep(1);
                } else {
                  router.push(`/riwayat/${orderId}/ubah-jadwal`);
                }
              }}
              className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>
            <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
              Pembayaran Reschedule
            </h1>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* STEP 1: Rincian Reschedule & Pemilihan Bank                               */}
        {/* ========================================================================= */}
        {step === 1 ? (
          <div className="flex-1 overflow-y-auto px-5 py-4 pb-24 text-[11px]">
            {/* Header Pesanan */}
            <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
              <span className="font-bold text-neutral-900 text-xs">{user?.name || "Matt Shadows"}</span>
              <span className="font-semibold text-neutral-500 text-[10px]">ID Pesanan: {order.id}</span>
            </div>

            {/* Jadwal Section */}
            <div className="py-2.5 border-b border-neutral-100 space-y-1">
              <span className="font-bold text-neutral-900 block text-xs">Jadwal</span>
              <div className="flex justify-between text-neutral-600">
                <span>Tanggal Awal</span>
                <span className="font-medium text-neutral-800">{order.date}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Waktu Awal</span>
                <span className="font-medium text-neutral-800">{order.time || "09:00 – Selesai"}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Tanggal Reschedule</span>
                <span className="font-semibold text-neutral-800">{newDate || order.date}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Waktu Reschedule</span>
                <span className="font-semibold text-neutral-800">{newTime || order.time || "09:00"} – Selesai</span>
              </div>
            </div>

            {/* Alamat Utama */}
            <div className="py-2.5 border-b border-neutral-100">
              <span className="font-bold text-neutral-900 block text-xs mb-1">Alamat Utama</span>
              <p className="text-[10px] text-neutral-600 leading-relaxed">{order.address}</p>
            </div>

            {/* Layanan */}
            <div className="py-2.5 border-b border-neutral-100 space-y-1">
              <span className="font-bold text-neutral-900 block text-xs">Layanan</span>
              {order.items && order.items.length > 0 ? (
                order.items.map((item, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex justify-between text-neutral-700">
                      <span className="font-medium">{item.title}</span>
                      <span>{item.duration || "60 menit"}</span>
                    </div>
                    {item.addons?.map((addon, aIdx) => (
                      <div key={aIdx} className="flex justify-between text-neutral-500 text-[10px]">
                        <span>{addon}</span>
                        <span>20 menit</span>
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <>
                  <div className="flex justify-between text-neutral-700">
                    <span className="font-medium">Full Body Massage</span>
                    <span>60 menit</span>
                  </div>
                  <div className="flex justify-between text-neutral-500 text-[10px]">
                    <span>Kerokan, Lulur</span>
                    <span>20 menit</span>
                  </div>
                  <div className="flex justify-between text-neutral-700">
                    <span className="font-medium">Hot Stone Massage</span>
                    <span>90 menit</span>
                  </div>
                  <div className="flex justify-between text-neutral-500 text-[10px]">
                    <span>Refleksi</span>
                    <span>10 menit</span>
                  </div>
                  <div className="flex justify-between text-neutral-700">
                    <span className="font-medium">Thai Massage</span>
                    <span>120 menit</span>
                  </div>
                  <div className="flex justify-between text-neutral-500 text-[10px]">
                    <span>Totok Wajah</span>
                    <span>10 menit</span>
                  </div>
                </>
              )}
            </div>

            {/* Pemesan */}
            <div className="py-2.5 border-b border-neutral-100 space-y-1 text-neutral-700">
              <span className="font-bold text-neutral-900 block text-xs">Pemesan</span>
              <div className="flex justify-between">
                <span>{user?.name || "Matt Shadows"} (1)</span>
                <span className="text-neutral-500">Customer</span>
              </div>
              <div className="flex justify-between">
                <span>{order.therapist || "Amy Lee (P)"}</span>
                <span className="text-neutral-500">Terapis</span>
              </div>
              <div className="flex justify-between">
                <span>Syn Gates (L)</span>
                <span className="text-neutral-500">Terapis</span>
              </div>
              <div className="flex justify-between">
                <span>Emily Armstrong (P)</span>
                <span className="text-neutral-500">Terapis</span>
              </div>
            </div>

            {/* Detail Harga Awal */}
            <div className="py-2.5 border-b border-neutral-100 space-y-1">
              <span className="font-bold text-neutral-900 block text-xs">Detail Harga</span>
              {order.items && order.items.length > 0 ? (
                order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-neutral-600">
                    <span>{item.title}</span>
                    <span>{formatRp(item.basePrice || item.price)}</span>
                  </div>
                ))
              ) : (
                <>
                  <div className="flex justify-between text-neutral-600">
                    <span>Full Body Massage</span>
                    <span>Rp. 150.000</span>
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>Hot Stone Massage</span>
                    <span>Rp. 200.000</span>
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>Thai Massage</span>
                    <span>Rp. 250.000</span>
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>Layanan Tambahan</span>
                    <span>Rp. 10.000</span>
                  </div>
                </>
              )}
              <div className="flex justify-between font-semibold text-neutral-700 pt-1 border-t border-neutral-100">
                <span>Total Harga</span>
                <span>{formatRp(order.price)}</span>
              </div>
            </div>

            {/* Harga Reschedule (70%) */}
            <div className="py-3">
              <span className="font-bold text-neutral-900 block text-xs">Harga Reschedule</span>
              <div className="mt-1 flex justify-between items-center">
                <span className="text-sm font-bold text-neutral-900">Total Harga</span>
                <span className="text-sm font-bold text-neutral-900">{formatRp(rescheduleFee)}</span>
              </div>
            </div>

            {/* Dropdown Pilihan Bank */}
            <div className="mt-2 relative">
              <div
                onClick={() => setIsBankDropdownOpen(!isBankDropdownOpen)}
                className="w-full p-3 border border-neutral-300 rounded-xl flex items-center justify-between cursor-pointer bg-white"
              >
                <span className="font-bold text-neutral-800 text-xs">{selectedBank.label}</span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-500 transition-transform ${
                    isBankDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </div>

              {isBankDropdownOpen && (
                <div className="mt-1 border border-neutral-200 rounded-xl bg-white shadow-lg overflow-hidden z-20">
                  {BANK_OPTIONS.map((bank) => (
                    <div
                      key={bank.id}
                      onClick={() => {
                        setSelectedBank(bank);
                        setIsBankDropdownOpen(false);
                      }}
                      className="px-4 py-2.5 hover:bg-neutral-50 text-xs font-medium text-neutral-800 cursor-pointer border-b border-neutral-100 last:border-b-0"
                    >
                      {bank.label}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tombol Bawah */}
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() => router.push(`/riwayat/${orderId}/ubah-jadwal`)}
                className="flex-1 py-2.5 border border-[#086358] text-[#086358] text-xs font-semibold rounded-full hover:bg-teal-50 active:scale-95 transition-all text-center cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex-1 py-2.5 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-semibold rounded-full active:scale-95 transition-all text-center cursor-pointer shadow-sm"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* STEP 2: Rekening, Bukti Transfer & Konfirmasi                             */
          /* ========================================================================= */
          <div className="flex-1 overflow-y-auto px-5 py-4 pb-24 text-[11px]">
            {/* Timer Banner Teal */}
            <div className="bg-[#086358] rounded-2xl p-4 text-white text-center shadow-xs">
              <span className="text-[10px] font-medium opacity-90 block mb-2">
                Sisa Waktu pembayaran
              </span>
              <div className="flex items-center justify-center gap-6">
                <div>
                  <span className="text-xl font-bold">{hours}</span>
                  <span className="text-[9px] block opacity-80 mt-0.5">Jam</span>
                </div>
                <div className="text-lg font-bold opacity-60">:</div>
                <div>
                  <span className="text-xl font-bold">{minutes}</span>
                  <span className="text-[9px] block opacity-80 mt-0.5">Menit</span>
                </div>
                <div className="text-lg font-bold opacity-60">:</div>
                <div>
                  <span className="text-xl font-bold">{seconds}</span>
                  <span className="text-[9px] block opacity-80 mt-0.5">Detik</span>
                </div>
              </div>
              <p className="text-[9px] opacity-75 mt-3">
                Selesaikan Pembayaran Sebelum Alamat Habis
              </p>
            </div>

            {/* Box Nomor Rekening */}
            <div className="mt-3.5 p-4 border border-neutral-200 rounded-2xl bg-white shadow-2xs">
              <div className="flex items-center justify-center mb-2">
                <span className="text-sm font-extrabold text-[#005EAA] tracking-wider">
                  {selectedBank.bankName}
                </span>
              </div>
              <span className="text-[10px] text-neutral-500 block text-center">No rekening :</span>
              <div className="mt-1 flex items-center justify-center gap-3">
                <span className="text-base font-bold text-emerald-600 tracking-wider">
                  {selectedBank.accNum}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="p-1 hover:bg-neutral-100 rounded text-neutral-500 cursor-pointer"
                  title="Salin Rekening"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Ringkasan Pesanan Singkat */}
            <div className="mt-4 pt-3 border-t border-neutral-100 text-[10.5px] space-y-1.5">
              <div className="flex justify-between font-bold text-neutral-900">
                <span>{user?.name || "Matt Shadows"}</span>
                <span>ID Pesanan: {order.id}</span>
              </div>
              
              {/* Jadwal */}
              <div className="space-y-0.5">
                <span className="font-bold text-neutral-900 block text-xs">Jadwal</span>
                <div className="flex justify-between text-neutral-600">
                  <span>Tanggal</span>
                  <span className="font-medium text-neutral-800">{newDate || order.date}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Waktu</span>
                  <span className="font-medium text-neutral-800">{newTime || order.time || "09:00 – Selesai"}</span>
                </div>
              </div>

              {/* Alamat Utama */}
              <div className="pt-2 border-t border-neutral-100">
                <span className="font-bold text-neutral-900 block text-xs mb-1">Alamat Utama</span>
                <p className="text-[10px] text-neutral-600 leading-relaxed">{order.address}</p>
              </div>

              {/* Layanan */}
              <div className="pt-2 border-t border-neutral-100 space-y-1">
                <span className="font-bold text-neutral-900 block text-xs">Layanan</span>
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <div className="flex justify-between text-neutral-700">
                        <span className="font-medium">{item.title}</span>
                        <span>{item.duration || "60 menit"}</span>
                      </div>
                      {item.addons?.map((addon, aIdx) => (
                        <div key={aIdx} className="flex justify-between text-neutral-500 text-[10px]">
                          <span>{addon}</span>
                          <span>20 menit</span>
                        </div>
                      ))}
                    </div>
                  ))
                ) : (
                  <>
                    <div className="flex justify-between text-neutral-700">
                      <span className="font-medium">Full Body Massage</span>
                      <span>60 menit</span>
                    </div>
                    <div className="flex justify-between text-neutral-500 text-[10px]">
                      <span>Kerokan, Lulur</span>
                      <span>20 menit</span>
                    </div>
                    <div className="flex justify-between text-neutral-700">
                      <span className="font-medium">Hot Stone Massage</span>
                      <span>90 menit</span>
                    </div>
                    <div className="flex justify-between text-neutral-500 text-[10px]">
                      <span>Refleksi</span>
                      <span>10 menit</span>
                    </div>
                    <div className="flex justify-between text-neutral-700">
                      <span className="font-medium">Thai Massage</span>
                      <span>120 menit</span>
                    </div>
                    <div className="flex justify-between text-neutral-500 text-[10px]">
                      <span>Totok Wajah</span>
                      <span>10 menit</span>
                    </div>
                  </>
                )}
              </div>

              {/* Pemesan */}
              <div className="pt-2 border-t border-neutral-100 space-y-1 text-neutral-700">
                <span className="font-bold text-neutral-900 block text-xs">Pemesan</span>
                <div className="flex justify-between">
                  <span>{user?.name || "Matt Shadows"} (1)</span>
                  <span className="text-neutral-500">Customer</span>
                </div>
                <div className="flex justify-between">
                  <span>{order.therapist || "Amy Lee (P)"}</span>
                  <span className="text-neutral-500">Terapis</span>
                </div>
                <div className="flex justify-between">
                  <span>Syn Gates (L)</span>
                  <span className="text-neutral-500">Terapis</span>
                </div>
                <div className="flex justify-between">
                  <span>Emily Armstrong (P)</span>
                  <span className="text-neutral-500">Terapis</span>
                </div>
              </div>

              {/* Detail Harga */}
              <div className="pt-2 border-t border-neutral-100 space-y-1">
                <span className="font-bold text-neutral-900 block text-xs">Detail Harga</span>
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-neutral-600">
                      <span>{item.title}</span>
                      <span>{formatRp(item.basePrice || item.price)}</span>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="flex justify-between text-neutral-600">
                      <span>Full Body Massage</span>
                      <span>Rp. 150.000</span>
                    </div>
                    <div className="flex justify-between text-neutral-600">
                      <span>Hot Stone Massage</span>
                      <span>Rp. 200.000</span>
                    </div>
                    <div className="flex justify-between text-neutral-600">
                      <span>Thai Massage</span>
                      <span>Rp. 250.000</span>
                    </div>
                    <div className="flex justify-between text-neutral-600">
                      <span>Layanan Tambahan</span>
                      <span>Rp. 10.000</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between font-semibold text-neutral-700 pt-1 border-t border-neutral-100">
                  <span>Total Harga</span>
                  <span>{formatRp(order.price)}</span>
                </div>
              </div>

              {/* Harga Reschedule */}
              <div className="pt-2.5 border-t border-neutral-100">
                <span className="font-bold text-neutral-900 block text-xs">Harga Reschedule</span>
                <div className="mt-1 flex justify-between items-center">
                  <span className="text-sm font-bold text-neutral-900">Total Harga</span>
                  <span className="text-sm font-bold text-neutral-900">{formatRp(rescheduleFee)}</span>
                </div>
              </div>

              {/* Pembayaran Rincian */}
              <div className="pt-2.5 border-t border-neutral-100 space-y-1">
                <span className="font-bold text-neutral-900 block text-xs">Pembayaran</span>
                <div className="flex justify-between text-neutral-600">
                  <span>Nama Pengirim</span>
                  <span className="font-medium text-neutral-800">{user?.name || "Matt Shadows"}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Metode Pembayaran</span>
                  <span className="font-medium text-neutral-800">Transfer</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Nama bank</span>
                  <span className="font-medium text-neutral-800">{selectedBank.bankName}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Status Pembayaran</span>
                  <span className="font-bold text-red-500">Belum lunas</span>
                </div>
              </div>
            </div>

            {/* Perhatian & Contoh Struk */}
            <div className="mt-5 pt-3 border-t border-neutral-100 text-center">
              <span className="font-bold text-neutral-900 block text-xs">Perhatian</span>
              <p className="text-[10px] text-neutral-600 mt-1 leading-relaxed">
                Kami harap anda melakukan pengiriman tanda bukti pembayaran transfer pada kami sebagai bukti pendukung
              </p>
            </div>

            {/* Foto Contoh Struk */}
            <div className="mt-3">
              <span className="font-bold text-neutral-800 block text-[11px] mb-2">Contoh Struk</span>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-28 rounded-xl bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center p-1">
                  <div className="p-2 text-[7px] text-neutral-600 space-y-1 font-mono w-full bg-white rounded shadow-2xs">
                    <p className="font-bold text-center text-neutral-800">{selectedBank.bankName}</p>
                    <p>TGL: {newDate || order.date}</p>
                    <p>TOTAL: {formatRp(rescheduleFee)}</p>
                    <p className="text-center font-bold text-emerald-600 pt-1">BERHASIL</p>
                  </div>
                </div>
                <div className="h-28 rounded-xl bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center p-1">
                  <div className="p-2 text-[7px] text-neutral-600 space-y-1 font-mono w-full bg-white rounded shadow-2xs">
                    <p className="font-bold text-center text-neutral-800">TRANSFER ATM</p>
                    <p>KE: PIJATIN</p>
                    <p>JUMLAH: {formatRp(rescheduleFee)}</p>
                    <p className="text-center font-bold text-emerald-600 pt-1">SUKSES</p>
                  </div>
                </div>
              </div>

              <ul className="mt-3 text-[9.5px] text-neutral-500 space-y-1 list-disc list-inside">
                <li>Perhatikan kualitas cahaya foto yang anda unggah</li>
                <li>Perhatikan kualitas hasil foto pengambilan</li>
                <li>Pastikan nominal sesuai dengan pembayaran anda agar segera kami proses</li>
              </ul>

              {previewUrl && (
                <div className="mt-3 p-2 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-10 h-10 object-cover rounded-lg border shrink-0"
                    />
                    <div className="truncate">
                      <span className="text-[10px] font-bold text-neutral-800 block truncate">
                        {selectedFile?.name || "Bukti Transfer"}
                      </span>
                      <span className="text-[9px] text-emerald-700">Siap dikirim</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                    className="p-1 text-neutral-400 hover:text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Hidden Inputs */}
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

              {/* Tombol Upload File & Ambil Foto */}
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-2 border border-[#086358] text-[#086358] text-xs font-semibold rounded-full hover:bg-teal-50 active:scale-95 transition-all text-center cursor-pointer shadow-2xs"
                >
                  Upload file
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex-1 py-2 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-semibold rounded-full active:scale-95 transition-all text-center cursor-pointer shadow-2xs"
                >
                  Ambil foto
                </button>
              </div>

              {/* Tombol Kirim Konfirmasi Bukti */}
              {previewUrl && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={handleKirimBukti}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-sm cursor-pointer"
                  >
                    Kirim Bukti Pembayaran
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modal Berhasil Kirim Bukti */}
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
                Bukti pembayaran reschedule Anda sedang diverifikasi. Jadwal baru akan segera dikonfirmasi.
              </p>

              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false);
                  router.push(`/riwayat/${orderId}`);
                }}
                className="mt-5 w-full py-2.5 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-sm cursor-pointer"
              >
                Kembali ke Detail Pesanan
              </button>
            </div>
          </div>
        )}

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
      </main>
    </div>
  );
}

export default function PembayaranReschedulePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white text-xs">Memuat...</div>}>
      <PembayaranRescheduleContent />
    </Suspense>
  );
}
