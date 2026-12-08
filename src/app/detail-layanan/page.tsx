"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  ShoppingBag,
  Plus,
  MapPin,
  Calendar,
  Clock,
  Clock3,
  Check,
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

// Master Service Data
const SERVICES_DATA: Record<
  string,
  {
    id: string;
    title: string;
    desc: string;
    imgUrl: string;
    durations: { label: string; value: string; minutes: number; price: number; name: string }[];
  }
> = {
  "1": {
    id: "1",
    title: "Full Body Massage",
    desc: "Full body massage atau pijat di seluruh bagian tubuh, mulai dari kaki, tangan, pinggang, punggung, leher, dan kepala (tidak termasuk alat vital). Tujuan dan kegunaan memperlancar peredaran darah, meredakan pegal, serta mengembalikan kebugaran tubuh secara menyeluruh.",
    imgUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
    durations: [
      { label: "Durasi Pijat", value: "60menit", minutes: 60, price: 100000, name: "60 Menit" },
      { label: "Durasi Pijat", value: "90menit", minutes: 90, price: 150000, name: "90 Menit" },
      { label: "Durasi Pijat", value: "120menit", minutes: 120, price: 200000, name: "120 Menit" },
    ],
  },
  "2": {
    id: "2",
    title: "Hot Stone Massage",
    desc: "Nikmati sensasi hangat yang meresap ke dalam otot Anda menggunakan batuan basal vulkanik alami yang dipanaskan. Sangat ampuh untuk meredakan ketegangan mendalam dan meningkatkan relaksasi spiritual.",
    imgUrl: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80",
    durations: [
      { label: "Durasi Pijat", value: "60menit", minutes: 60, price: 150000, name: "60 Menit" },
      { label: "Durasi Pijat", value: "90menit", minutes: 90, price: 200000, name: "90 Menit" },
      { label: "Durasi Pijat", value: "120menit", minutes: 120, price: 250000, name: "120 Menit" },
    ],
  },
  "3": {
    id: "3",
    title: "Thai Massage",
    desc: "Berasal dari tradisi kuno di Thailand yang menggabungkan peregangan pasif dan tekanan lembut di sepanjang garis energi tubuh. Meningkatkan fleksibilitas, memperbaiki postur, dan membangkitkan vitalitas.",
    imgUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
    durations: [
      { label: "Durasi Pijat", value: "60menit", minutes: 60, price: 150000, name: "60 Menit" },
      { label: "Durasi Pijat", value: "90menit", minutes: 90, price: 200000, name: "90 Menit" },
      { label: "Durasi Pijat", value: "120menit", minutes: 120, price: 250000, name: "120 Menit" },
    ],
  },
  "4": {
    id: "4",
    title: "Traditional Massage",
    desc: "Kami menghormati warisan budaya pijat kuno Indonesia yang menggunakan minyak aromaterapi alami berkualitas tinggi serta teknik urut nusantara untuk melancarkan sirkulasi darah dan melepas penat.",
    imgUrl: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80",
    durations: [
      { label: "Durasi Pijat", value: "60menit", minutes: 60, price: 150000, name: "60 Menit" },
      { label: "Durasi Pijat", value: "90menit", minutes: 90, price: 200000, name: "90 Menit" },
      { label: "Durasi Pijat", value: "120menit", minutes: 120, price: 250000, name: "120 Menit" },
    ],
  },
  "5": {
    id: "5",
    title: "Deep Tissue Massage",
    desc: "Teknik yang kuat ini fokus pada lapisan terdalam jaringan otot, tendon, dan fasia untuk melepaskan simpul ketegangan kronis, terutama bagi Anda yang beraktivitas berat atau sering berolahraga.",
    imgUrl: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=600&q=80",
    durations: [
      { label: "Durasi Pijat", value: "60menit", minutes: 60, price: 150000, name: "60 Menit" },
      { label: "Durasi Pijat", value: "90menit", minutes: 90, price: 200000, name: "90 Menit" },
      { label: "Durasi Pijat", value: "120menit", minutes: 120, price: 250000, name: "120 Menit" },
    ],
  },
  "6": {
    id: "6",
    title: "Swedish Massage",
    desc: "Kami menawarkan kombinasi yang sempurna antara usapan lembut, remasan, dan getaran yang merilekskan seluruh sistem syaraf, mengurangi stres, dan memperbaiki sirkulasi oksigen.",
    imgUrl: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80",
    durations: [
      { label: "Durasi Pijat", value: "60menit", minutes: 60, price: 150000, name: "60 Menit" },
      { label: "Durasi Pijat", value: "90menit", minutes: 90, price: 200000, name: "90 Menit" },
      { label: "Durasi Pijat", value: "120menit", minutes: 120, price: 250000, name: "120 Menit" },
    ],
  },
};

// 4 Optional Add-ons as shown in mockup
const ADDITIONAL_SERVICES = [
  {
    id: "kerokan",
    name: "Kerokan",
    duration: "10 menit",
    minutes: 10,
    price: 10000,
    desc: "Pengalaman kerokan unik yang menghilangkan kulit mati, merangsang peredaran darah, dan memberikan kelegaan otot.",
  },
  {
    id: "lulur",
    name: "Lulur",
    duration: "10 menit",
    minutes: 10,
    price: 10000,
    desc: "Pengalaman kerokan unik yang menghilangkan kulit mati, merangsang peredaran darah, dan memberikan kelegaan otot.",
  },
  {
    id: "totok_wajah",
    name: "Totok Wajah",
    duration: "10 menit",
    minutes: 10,
    price: 10000,
    desc: "Pengalaman kerokan unik yang menghilangkan kulit mati, merangsang peredaran darah, dan memberikan kelegaan otot.",
  },
  {
    id: "refleksi",
    name: "Refleksi",
    duration: "10 menit",
    minutes: 10,
    price: 10000,
    desc: "Pengalaman kerokan unik yang menghilangkan kulit mati, merangsang peredaran darah, dan memberikan kelegaan otot.",
  },
];

function DetailLayananContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { cartItems, addToCart, addMultipleToCart, clearCart, updateCartItem, totalCartCount } = useCart();
  const { addresses } = useAuth();

  // Check if we are editing an existing item from Cart/Pembayaran
  const editCartId = searchParams.get("editCartId");
  const existingItem = editCartId ? cartItems.find((ci) => ci.id === editCartId) : null;

  // Get service from URL param or existing item, or default to "1" (Full Body Massage)
  const paramServiceId = searchParams.get("id");
  const initialServiceId = (paramServiceId && SERVICES_DATA[paramServiceId]) ? paramServiceId : (existingItem?.serviceId || "1");
  const currentService = SERVICES_DATA[initialServiceId] || SERVICES_DATA["1"];
  const durationOptions = currentService.durations;

  const primaryAddress = addresses.find((a) => a.isPrimary) || addresses[0];
  const addressText = primaryAddress
    ? `${primaryAddress.detail}, ${primaryAddress.kecamatan}, ${primaryAddress.kabupaten}`
    : "Belum ada alamat. Ketuk untuk isi alamat";

  // State pilihan jumlah terapis (1 Terapis atau 2 Terapis)
  const [therapistCount, setTherapistCount] = useState<number>(existingItem?.quantity === 2 ? 2 : 1);
  const [selectedGenderTherapist2, setSelectedGenderTherapist2] = useState<"Laki-Laki" | "Perempuan">("Perempuan");

  // Form states initialized with existing values if editing
  const [selectedDuration, setSelectedDuration] = useState(
    existingItem
      ? durationOptions.find((d) => d.name === existingItem.duration)?.value || durationOptions[0].value
      : durationOptions[0].value
  );
  const [isDurationDropdownOpen, setIsDurationDropdownOpen] = useState(false);
  const [selectedGender, setSelectedGender] = useState<"Laki-Laki" | "Perempuan">(
    existingItem?.therapistGender || "Laki-Laki"
  );
  // Layanan tambahan terpisah untuk Terapis 1 dan Terapis 2
  const [selectedAddons, setSelectedAddons] = useState<string[]>(
    existingItem?.addons
      ? ADDITIONAL_SERVICES.filter((a) => existingItem.addons?.includes(a.name)).map((a) => a.id)
      : []
  );
  const [selectedAddonsTherapist2, setSelectedAddonsTherapist2] = useState<string[]>([]);
  // Tab terapis aktif saat memilih layanan tambahan (1 atau 2)
  const [activeAddonTherapistTab, setActiveAddonTherapistTab] = useState<1 | 2>(1);

  // Helper format tanggal DD-MM-YYYY
  const formatTodayDate = () => {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, "0");
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const y = now.getFullYear();
    return `${d}-${m}-${y}`;
  };

  // Helper estimasi jam awal yang pas dari jam sekarang (misal sekarang 14:15 -> 15.00)
  const getNextAvailableHour = () => {
    const now = new Date();
    let nextH = now.getHours() + 1;
    if (nextH < 8) nextH = 8;
    if (nextH > 21) nextH = 21;
    return `${String(nextH).padStart(2, "0")}.00`;
  };

  // Date & Time states
  const [selectedDate, setSelectedDate] = useState(() => existingItem?.date || formatTodayDate());
  const [selectedStartTime, setSelectedStartTime] = useState(() => {
    if (existingItem?.time) {
      const startPart = existingItem.time.split(/[-–]/)[0].trim().replace(" WIB", "");
      if (startPart) return startPart;
    }
    return getNextAvailableHour();
  });
  const [customTimeInput, setCustomTimeInput] = useState("");
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Price & Duration calculations
  const durationObj = durationOptions.find((d) => d.value === selectedDuration) || durationOptions[0];
  const basePrice = durationObj.price;

  // Addons Terapis 1
  const addonsTotalT1 = selectedAddons.reduce((sum, id) => {
    const item = ADDITIONAL_SERVICES.find((a) => a.id === id);
    return sum + (item ? item.price : 0);
  }, 0);
  const addonsDurationMinutesT1 = selectedAddons.reduce((sum, id) => {
    const item = ADDITIONAL_SERVICES.find((a) => a.id === id);
    return sum + (item ? item.minutes : 0);
  }, 0);

  // Addons Terapis 2
  const addonsTotalT2 = therapistCount === 2
    ? selectedAddonsTherapist2.reduce((sum, id) => {
        const item = ADDITIONAL_SERVICES.find((a) => a.id === id);
        return sum + (item ? item.price : 0);
      }, 0)
    : 0;
  const addonsDurationMinutesT2 = therapistCount === 2
    ? selectedAddonsTherapist2.reduce((sum, id) => {
        const item = ADDITIONAL_SERVICES.find((a) => a.id === id);
        return sum + (item ? item.minutes : 0);
      }, 0)
    : 0;

  // Total durasi pelaksanaan (karena terapis datang bersamaan/paralel, durasi total adalah durasi terpanjang)
  const effectiveAddonsDuration = Math.max(addonsDurationMinutesT1, addonsDurationMinutesT2);
  const totalDurationMinutes = durationObj.minutes + effectiveAddonsDuration;

  // Total harga gabungan: (BasePrice + Addons T1) + (BasePrice + Addons T2 jika 2 terapis)
  const priceT1 = basePrice + addonsTotalT1;
  const priceT2 = basePrice + addonsTotalT2;
  const totalPrice = therapistCount === 2 ? priceT1 + priceT2 : priceT1;
  const addonsTotal = therapistCount === 2 ? addonsTotalT1 + addonsTotalT2 : addonsTotalT1;
  const addonsDurationMinutes = effectiveAddonsDuration;

  // Fungsi helper untuk menghitung jam selesai otomatis
  const calculateEndTime = (startTimeStr: string, addMinutes: number) => {
    const parts = startTimeStr.replace(" WIB", "").split(/[\.:]/);
    const startHour = parseInt(parts[0], 10) || 9;
    const startMin = parseInt(parts[1], 10) || 0;
    const totalStartMins = startHour * 60 + startMin;
    const totalEndMins = totalStartMins + addMinutes;
    const endHour = Math.floor(totalEndMins / 60) % 24;
    const endMin = totalEndMins % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${pad(endHour)}.${pad(endMin)}`;
  };

  // Jam lengkap terhitung: contoh "09.00 - 10.40 WIB"
  const formattedCalculatedTime = useMemo(() => {
    const endStr = calculateEndTime(selectedStartTime, totalDurationMinutes);
    return `${selectedStartTime} - ${endStr} WIB`;
  }, [selectedStartTime, totalDurationMinutes]);

  // Calendar month/year navigation state - Default ke bulan & tahun sekarang (bukan Oktober 2025)
  const [currentMonth, setCurrentMonth] = useState(10);
  const [currentYear, setCurrentYear] = useState(2026);
  const [selectedDay, setSelectedDay] = useState<number | null>(24);

  useEffect(() => {
    const now = new Date();
    setCurrentMonth(now.getMonth());
    setCurrentYear(now.getFullYear());
    setSelectedDay(now.getDate());
  }, []);

  const toggleAddon = (id: string, targetTherapist: 1 | 2 = 1) => {
    if (targetTherapist === 1) {
      if (selectedAddons.includes(id)) {
        setSelectedAddons(selectedAddons.filter((item) => item !== id));
      } else {
        setSelectedAddons([...selectedAddons, id]);
      }
    } else {
      if (selectedAddonsTherapist2.includes(id)) {
        setSelectedAddonsTherapist2(selectedAddonsTherapist2.filter((item) => item !== id));
      } else {
        setSelectedAddonsTherapist2([...selectedAddonsTherapist2, id]);
      }
    }
  };

  const getAddonNamesT1 = () => {
    return selectedAddons
      .map((id) => ADDITIONAL_SERVICES.find((a) => a.id === id)?.name)
      .filter((n): n is string => Boolean(n));
  };

  const getAddonNamesT2 = () => {
    return selectedAddonsTherapist2
      .map((id) => ADDITIONAL_SERVICES.find((a) => a.id === id)?.name)
      .filter((n): n is string => Boolean(n));
  };

  const handleSaveOrAddToCart = () => {
    const addonNamesT1 = getAddonNamesT1();
    const addonNamesT2 = getAddonNamesT2();

    if (existingItem && editCartId) {
      // Update existing item
      updateCartItem(editCartId, {
        serviceId: currentService.id,
        title: currentService.title,
        therapistGender: selectedGender,
        duration: durationObj.name,
        durationMinutes: durationObj.minutes,
        addons: addonNamesT1,
        addonsDurationMinutes: addonsDurationMinutesT1,
        addonsPrice: addonsTotalT1,
        basePrice,
        price: totalPrice,
        formattedPrice: `Rp${totalPrice.toLocaleString("id-ID")}`,
        quantity: therapistCount,
        imageUrl: currentService.imgUrl,
        date: selectedDate,
        time: formattedCalculatedTime,
      });
      setShowSuccessToast(true);
      setTimeout(() => {
        router.push("/pembayaran");
      }, 700);
      return;
    }

    if (therapistCount === 2) {
      const itemsToInsert = [
        {
          serviceId: `${currentService.id}-t1`,
          title: `${currentService.title} (Terapis 1)`,
          therapistGender: selectedGender,
          duration: durationObj.name,
          durationMinutes: durationObj.minutes,
          addons: addonNamesT1,
          addonsDurationMinutes: addonsDurationMinutesT1,
          addonsPrice: addonsTotalT1,
          basePrice,
          price: priceT1,
          formattedPrice: `Rp${priceT1.toLocaleString("id-ID")}`,
          quantity: 1,
          imageUrl: currentService.imgUrl,
          date: selectedDate,
          time: formattedCalculatedTime,
        },
        {
          serviceId: `${currentService.id}-t2`,
          title: `${currentService.title} (Terapis 2)`,
          therapistGender: selectedGenderTherapist2,
          duration: durationObj.name,
          durationMinutes: durationObj.minutes,
          addons: addonNamesT2,
          addonsDurationMinutes: addonsDurationMinutesT2,
          addonsPrice: addonsTotalT2,
          basePrice,
          price: priceT2,
          formattedPrice: `Rp${priceT2.toLocaleString("id-ID")}`,
          quantity: 1,
          imageUrl: currentService.imgUrl,
          date: selectedDate,
          time: formattedCalculatedTime,
        },
      ];
      if (addMultipleToCart) {
        addMultipleToCart(itemsToInsert);
      } else {
        itemsToInsert.forEach((it) => addToCart(it));
      }
    } else {
      // 1 Terapis tunggal
      addToCart({
        serviceId: currentService.id,
        title: currentService.title,
        therapistGender: selectedGender,
        duration: durationObj.name,
        durationMinutes: durationObj.minutes,
        addons: addonNamesT1,
        addonsDurationMinutes: addonsDurationMinutesT1,
        addonsPrice: addonsTotalT1,
        basePrice,
        price: totalPrice,
        formattedPrice: `Rp${totalPrice.toLocaleString("id-ID")}`,
        quantity: 1,
        imageUrl: currentService.imgUrl,
        date: selectedDate,
        time: formattedCalculatedTime,
      });
    }

    setShowSuccessToast(true);
    setTimeout(() => {
      setShowSuccessToast(false);
    }, 2500);
  };

  const handlePesanSekarang = () => {
    const addonNamesT1 = getAddonNamesT1();
    const addonNamesT2 = getAddonNamesT2();

    if (existingItem && editCartId) {
      updateCartItem(editCartId, {
        serviceId: currentService.id,
        title: currentService.title,
        therapistGender: selectedGender,
        duration: durationObj.name,
        durationMinutes: durationObj.minutes,
        addons: addonNamesT1,
        addonsDurationMinutes: addonsDurationMinutesT1,
        addonsPrice: addonsTotalT1,
        basePrice,
        price: totalPrice,
        formattedPrice: `Rp${totalPrice.toLocaleString("id-ID")}`,
        quantity: therapistCount,
        imageUrl: currentService.imgUrl,
        date: selectedDate,
        time: formattedCalculatedTime,
      });
    } else {
      // Saat Pesan Sekarang (Direct Checkout), kosongkan cart lama agar hanya membawa layanan yang baru saja di-checkout
      clearCart();

      if (therapistCount === 2) {
        // Simpan 2 slot pesanan untuk 2 terapis
        const itemsToInsert = [
          {
            serviceId: `${currentService.id}-t1`,
            title: `${currentService.title} (Terapis 1)`,
            therapistGender: selectedGender,
            duration: durationObj.name,
            durationMinutes: durationObj.minutes,
            addons: addonNamesT1,
            addonsDurationMinutes: addonsDurationMinutesT1,
            addonsPrice: addonsTotalT1,
            basePrice,
            price: priceT1,
            formattedPrice: `Rp${priceT1.toLocaleString("id-ID")}`,
            quantity: 1,
            imageUrl: currentService.imgUrl,
            date: selectedDate,
            time: formattedCalculatedTime,
          },
          {
            serviceId: `${currentService.id}-t2`,
            title: `${currentService.title} (Terapis 2)`,
            therapistGender: selectedGenderTherapist2,
            duration: durationObj.name,
            durationMinutes: durationObj.minutes,
            addons: addonNamesT2,
            addonsDurationMinutes: addonsDurationMinutesT2,
            addonsPrice: addonsTotalT2,
            basePrice,
            price: priceT2,
            formattedPrice: `Rp${priceT2.toLocaleString("id-ID")}`,
            quantity: 1,
            imageUrl: currentService.imgUrl,
            date: selectedDate,
            time: formattedCalculatedTime,
          },
        ];
        if (addMultipleToCart) {
          addMultipleToCart(itemsToInsert);
        } else {
          itemsToInsert.forEach((it) => addToCart(it));
        }
      } else {
        addToCart({
          serviceId: currentService.id,
          title: currentService.title,
          therapistGender: selectedGender,
          duration: durationObj.name,
          durationMinutes: durationObj.minutes,
          addons: addonNamesT1,
          addonsDurationMinutes: addonsDurationMinutesT1,
          addonsPrice: addonsTotalT1,
          basePrice,
          price: totalPrice,
          formattedPrice: `Rp${totalPrice.toLocaleString("id-ID")}`,
          quantity: 1,
          imageUrl: currentService.imgUrl,
          date: selectedDate,
          time: formattedCalculatedTime,
        });
      }
    }

    // Meneruskan langsung ke halaman Pembayaran (Checkout)
    router.push("/pembayaran");
  };

  // Calendar days generator
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // Monday = 0
  const monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const handleDateSelect = (day: number) => {
    setSelectedDay(day);
    const dayStr = day < 10 ? `0${day}` : `${day}`;
    const mStr = currentMonth + 1 < 10 ? `0${currentMonth + 1}` : `${currentMonth + 1}`;
    setSelectedDate(`${dayStr}-${mStr}-${currentYear}`);
    setShowCalendarModal(false);
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Top Dark Teal Header */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          <div className="pt-2 pb-3.5 px-4 flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => router.back()}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
                aria-label="Kembali"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
              <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
                {editCartId ? "Ubah Detail Layanan" : "Detail Layanan"}
              </h1>
            </div>

            <Link
              href="/keranjang"
              className="relative p-1 text-white hover:opacity-80 transition-all inline-flex items-center justify-center cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5 stroke-[2]" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center border-2 border-[#086358]">
                  {totalCartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-32 no-scrollbar">
          
          {/* Top Banner / Illustration with subtle curved green window backdrop */}
          <div className="relative w-full h-[190px] bg-emerald-50/40 flex items-center justify-center overflow-hidden border-b border-neutral-100">
            {/* Soft decorative rounded arched window backdrop as in mockup */}
            <div className="absolute w-[240px] h-[190px] rounded-t-full bg-[#E5F5F1] opacity-90 -bottom-4 border-2 border-emerald-100/60" />

            <div className="relative z-10 w-[240px] h-[155px] flex items-center justify-center drop-shadow-sm">
              <img
                src={currentService.imgUrl}
                alt={currentService.title}
                className="w-full h-full object-cover rounded-2xl shadow-sm"
              />
            </div>
          </div>

          {/* Service Title & Description */}
          <div className="px-4 pt-3.5 pb-2">
            <h2 className="text-xs font-bold text-neutral-900 tracking-tight">
              {currentService.title}
            </h2>
            <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">
              {currentService.desc}
            </p>
            <button className="text-[10px] font-semibold text-[#0B5C52] mt-0.5 hover:underline cursor-pointer">
              tampilkan lebih banyak
            </button>
          </div>

          {/* Lokasi Saya */}
          <div className="px-4 py-2 border-t border-neutral-100">
            <div className="flex items-start gap-1.5 text-neutral-700">
              <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="text-[11px] font-bold block text-neutral-900">
                  Lokasi saya
                </span>
                <p className="text-[10px] text-neutral-500 line-clamp-2 leading-tight mt-0.5">
                  {addressText}
                </p>
              </div>
              <Link
                href="/alamat"
                className="text-neutral-400 hover:text-neutral-600 p-0.5 mt-0.5"
              >
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Durasi Pijat Dropdown */}
          <div className="px-4 py-2 border-t border-neutral-100">
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDurationDropdownOpen(!isDurationDropdownOpen)}
                className="w-full flex items-center justify-between px-3 py-2 border border-neutral-300 rounded-lg text-neutral-700 bg-white hover:bg-neutral-50 text-xs transition-colors"
              >
                <div className="flex items-center gap-2 text-neutral-500">
                  <Clock3 className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-medium text-neutral-800">
                    {durationObj.name} (Rp {durationObj.price.toLocaleString("id-ID")})
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${
                    isDurationDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {isDurationDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-neutral-200 rounded-lg shadow-lg z-30 overflow-hidden py-1">
                  {durationOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setSelectedDuration(opt.value);
                        setIsDurationDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-teal-50/50 transition-colors ${
                        selectedDuration === opt.value
                          ? "bg-teal-50 font-bold text-[#0B5C52]"
                          : "text-neutral-700 font-normal"
                      }`}
                    >
                      <span>{opt.name}</span>
                      <span className="text-[11px] text-neutral-500">
                        Rp {opt.price.toLocaleString("id-ID")}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Jumlah Terapis yang Dibutuhkan */}
          <div className="px-4 py-2.5 border-t border-neutral-100 bg-[#F4FAF8]/60">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-bold text-neutral-800">
                Jumlah Terapis Yang Dibutuhkan <span className="text-red-500">*</span>
              </label>
              <span className="text-[10px] text-[#086358] font-bold bg-[#EAF7F4] px-2 py-0.5 rounded-full">
                {therapistCount} Terapis
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-1">
              <button
                type="button"
                onClick={() => setTherapistCount(1)}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  therapistCount === 1
                    ? "border-[#086358] bg-[#086358] text-white shadow-xs"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300"
                }`}
              >
                <span>1 Terapis</span>
              </button>

              <button
                type="button"
                onClick={() => setTherapistCount(2)}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  therapistCount === 2
                    ? "border-[#086358] bg-[#086358] text-white shadow-xs"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300"
                }`}
              >
                <span>2 Terapis (Pijat Bersama)</span>
              </button>
            </div>
            {therapistCount === 2 && (
              <p className="text-[9.5px] text-[#086358] mt-1.5 leading-snug">
                Dua terapis akan datang bersamaan untuk melayani 2 orang sekaligus.
              </p>
            )}
          </div>

          {/* Pilih Gender Terapis */}
          <div className="px-4 py-2 border-t border-neutral-100">
            <label className="text-[11px] font-bold text-neutral-800 block mb-1.5">
              {therapistCount === 2 ? "Gender Terapis 1" : "Pilih Gender Terapis"} <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-1.5 text-xs text-neutral-700 cursor-pointer">
                <input
                  type="radio"
                  name="gender1"
                  value="Laki-Laki"
                  checked={selectedGender === "Laki-Laki"}
                  onChange={() => setSelectedGender("Laki-Laki")}
                  className="w-3.5 h-3.5 text-[#0B5C52] border-neutral-300 focus:ring-[#0B5C52]"
                />
                <span className="text-[11px]">Laki-laki</span>
              </label>

              <label className="flex items-center gap-1.5 text-xs text-neutral-700 cursor-pointer">
                <input
                  type="radio"
                  name="gender1"
                  value="Perempuan"
                  checked={selectedGender === "Perempuan"}
                  onChange={() => setSelectedGender("Perempuan")}
                  className="w-3.5 h-3.5 text-[#0B5C52] border-neutral-300 focus:ring-[#0B5C52]"
                />
                <span className="text-[11px]">Perempuan</span>
              </label>
            </div>
          </div>

          {/* Gender Terapis 2 jika membutuhkan 2 terapis */}
          {therapistCount === 2 && (
            <div className="px-4 py-2 border-t border-neutral-100 bg-[#FAFDFD]">
              <label className="text-[11px] font-bold text-neutral-800 block mb-1.5">
                Gender Terapis 2 <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-1.5 text-xs text-neutral-700 cursor-pointer">
                  <input
                    type="radio"
                    name="gender2"
                    value="Laki-Laki"
                    checked={selectedGenderTherapist2 === "Laki-Laki"}
                    onChange={() => setSelectedGenderTherapist2("Laki-Laki")}
                    className="w-3.5 h-3.5 text-[#0B5C52] border-neutral-300 focus:ring-[#0B5C52]"
                  />
                  <span className="text-[11px]">Laki-laki</span>
                </label>

                <label className="flex items-center gap-1.5 text-xs text-neutral-700 cursor-pointer">
                  <input
                    type="radio"
                    name="gender2"
                    value="Perempuan"
                    checked={selectedGenderTherapist2 === "Perempuan"}
                    onChange={() => setSelectedGenderTherapist2("Perempuan")}
                    className="w-3.5 h-3.5 text-[#0B5C52] border-neutral-300 focus:ring-[#0B5C52]"
                  />
                  <span className="text-[11px]">Perempuan</span>
                </label>
              </div>
            </div>
          )}

          {/* Layanan Tambahan (opsional) */}
          <div className="px-4 py-2.5 border-t border-neutral-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-neutral-800">
                Layanan Tambahan
              </span>
              <span className="text-[10px] text-red-500 font-medium italic">
                *opsional
              </span>
            </div>

            {therapistCount === 2 ? (
              /* Tampilan Khusus 2 Terapis: Langsung tampil jelas untuk Terapis 1 dan Terapis 2 berdampingan/terpisah */
              <div className="space-y-4">
                {/* 1. SEKSI TERAPIS 1 */}
                <div className="rounded-2xl border border-teal-200 bg-[#F4FAF8]/80 p-3 shadow-2xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-teal-100">
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#086358] text-white text-[10px] font-bold flex items-center justify-center">
                        1
                      </span>
                      <span className="text-[11px] font-bold text-[#086358]">
                        Layanan Tambahan Terapis 1 ({selectedGender})
                      </span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-medium">
                      {selectedAddons.length > 0
                        ? `${selectedAddons.length} dipilih`
                        : "Tidak ada"}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {ADDITIONAL_SERVICES.map((addon) => {
                      const isChecked = selectedAddons.includes(addon.id);
                      return (
                        <div
                          key={`t1-${addon.id}`}
                          onClick={() => toggleAddon(addon.id, 1)}
                          className={`flex items-start gap-2.5 p-2 rounded-xl border transition-all cursor-pointer select-none ${
                            isChecked
                              ? "bg-white border-[#2EB8A3] shadow-xs"
                              : "bg-white/60 border-neutral-200/80 hover:border-teal-300"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                              isChecked
                                ? "bg-[#2EB8A3] border-[#2EB8A3] text-white"
                                : "border-neutral-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-neutral-800">
                                {addon.name}
                              </span>
                              <span className="text-[11px] font-semibold text-neutral-800">
                                Rp{addon.price.toLocaleString("id-ID")}
                              </span>
                            </div>
                            <span className="text-[10px] text-neutral-400 block -mt-0.5">
                              {addon.duration}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. SEKSI TERAPIS 2 */}
                <div className="rounded-2xl border border-sky-200 bg-[#F0F8FF]/80 p-3 shadow-2xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-sky-100">
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-sky-700 text-white text-[10px] font-bold flex items-center justify-center">
                        2
                      </span>
                      <span className="text-[11px] font-bold text-sky-900">
                        Layanan Tambahan Terapis 2 ({selectedGenderTherapist2})
                      </span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-medium">
                      {selectedAddonsTherapist2.length > 0
                        ? `${selectedAddonsTherapist2.length} dipilih`
                        : "Tidak ada"}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {ADDITIONAL_SERVICES.map((addon) => {
                      const isChecked = selectedAddonsTherapist2.includes(addon.id);
                      return (
                        <div
                          key={`t2-${addon.id}`}
                          onClick={() => toggleAddon(addon.id, 2)}
                          className={`flex items-start gap-2.5 p-2 rounded-xl border transition-all cursor-pointer select-none ${
                            isChecked
                              ? "bg-white border-sky-500 shadow-xs"
                              : "bg-white/60 border-neutral-200/80 hover:border-sky-300"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                              isChecked
                                ? "bg-sky-600 border-sky-600 text-white"
                                : "border-neutral-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-neutral-800">
                                {addon.name}
                              </span>
                              <span className="text-[11px] font-semibold text-neutral-800">
                                Rp{addon.price.toLocaleString("id-ID")}
                              </span>
                            </div>
                            <span className="text-[10px] text-neutral-400 block -mt-0.5">
                              {addon.duration}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Tampilan 1 Terapis standar */
              <div className="space-y-3">
                {ADDITIONAL_SERVICES.map((addon) => {
                  const isChecked = selectedAddons.includes(addon.id);
                  return (
                    <div
                      key={addon.id}
                      onClick={() => toggleAddon(addon.id, 1)}
                      className="flex items-start gap-2.5 cursor-pointer select-none group"
                    >
                      <div
                        className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center transition-colors ${
                          isChecked
                            ? "bg-[#2EB8A3] border-[#2EB8A3] text-white"
                            : "border-neutral-300 bg-white group-hover:border-[#2EB8A3]"
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-neutral-800">
                            {addon.name}
                          </span>
                          <span className="text-[11px] font-semibold text-neutral-800">
                            Rp{addon.price.toLocaleString("id-ID")}
                          </span>
                        </div>
                        <span className="text-[10px] text-neutral-400 block -mt-0.5">
                          {addon.duration}
                        </span>
                        <p className="text-[9.5px] text-neutral-500 mt-0.5 leading-snug">
                          {addon.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Jadwal Layanan */}
          <div className="px-4 py-3 border-t border-neutral-100">
            <span className="text-[11px] font-bold text-neutral-800 block mb-2">
              Jadwal Layanan
            </span>

            <div className="flex items-center gap-2">
              {/* Tanggal Picker Button */}
              <div className="flex-1">
                <span className="text-[9px] text-neutral-400 block mb-0.5">Tanggal</span>
                <button
                  type="button"
                  onClick={() => setShowCalendarModal(true)}
                  className="w-full flex items-center gap-2 px-3 py-2 border border-neutral-300 rounded-lg text-neutral-700 bg-white hover:bg-neutral-50 text-[11px] transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="truncate">{selectedDate}</span>
                </button>
              </div>

              {/* Jam Picker Button */}
              <div className="flex-1">
                <span className="text-[9px] text-neutral-400 block mb-0.5">Jam Layanan</span>
                <button
                  type="button"
                  onClick={() => setShowTimeModal(true)}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 border border-neutral-300 rounded-lg text-neutral-700 bg-white hover:bg-neutral-50 text-[11px] transition-colors font-medium truncate"
                >
                  <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span className="truncate">{formattedCalculatedTime}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons as in Mockup */}
          <div className="px-4 pt-2 pb-4 space-y-2">
            {/* Button Tambahkan / Simpan Layanan */}
            <button
              type="button"
              onClick={handleSaveOrAddToCart}
              className="w-full py-2.5 bg-[#2EB8A3] hover:bg-[#259b8a] active:scale-98 text-white rounded-xl shadow-xs transition-all flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-[11px] font-semibold">
                {editCartId ? "Simpan Perubahan" : `Tambahkan ${currentService.title}`}
              </span>
              <span className="text-xs font-bold">Rp {totalPrice.toLocaleString("id-ID")}</span>
            </button>

            {/* Tombol + Pemesan */}
            <button
              type="button"
              onClick={handleSaveOrAddToCart}
              className="w-full py-2 bg-white border border-[#2EB8A3] text-[#0B5C52] hover:bg-teal-50 active:scale-98 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Pemesan</span>
            </button>
          </div>
        </div>

        {/* Bottom Bar: Total & Pesan Sekarang */}
        <div className="absolute bottom-0 inset-x-0 bg-white border-t border-neutral-100 px-4 py-3 flex items-center justify-between z-20 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
          <Link
            href="/keranjang"
            className="p-1.5 text-neutral-400 hover:text-[#0B5C52] active:scale-95 transition-all"
          >
            <ShoppingBag className="w-5 h-5 stroke-[2]" />
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-neutral-900">
              Rp {totalPrice.toLocaleString("id-ID")}
            </span>

            <button
              type="button"
              onClick={handlePesanSekarang}
              className="px-4 py-2 bg-[#0B5C52] hover:bg-[#08473f] active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Pesan Sekarang
            </button>
          </div>
        </div>

        {/* Toast Notifikasi Sukses */}
        {showSuccessToast && (
          <div className="absolute top-16 inset-x-4 z-50 bg-[#0B5C52] text-white text-xs px-3.5 py-2.5 rounded-xl shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
            <span>
              {editCartId
                ? `Perubahan ${currentService.title} berhasil disimpan!`
                : `"${currentService.title}" berhasil ditambahkan ke keranjang!`}
            </span>
            <Link href="/pembayaran" className="font-bold underline text-teal-200 ml-2">
              Lihat
            </Link>
          </div>
        )}

        {/* ========================================================================= */}
        {/* CALENDAR MODAL */}
        {/* ========================================================================= */}
        {showCalendarModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="w-full max-w-[280px] bg-white rounded-2xl p-4 shadow-2xl animate-in zoom-in-95 duration-150 text-neutral-800">
              {/* Calendar Header */}
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={() => {
                    if (currentMonth === 0) {
                      setCurrentMonth(11);
                      setCurrentYear(currentYear - 1);
                    } else {
                      setCurrentMonth(currentMonth - 1);
                    }
                  }}
                  className="p-1 text-neutral-500 hover:text-neutral-900"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold">
                  {monthNames[currentMonth]} {currentYear}
                </span>
                <button
                  onClick={() => {
                    if (currentMonth === 11) {
                      setCurrentMonth(0);
                      setCurrentYear(currentYear + 1);
                    } else {
                      setCurrentMonth(currentMonth + 1);
                    }
                  }}
                  className="p-1 text-neutral-500 hover:text-neutral-900"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Days header */}
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-neutral-400 mb-2">
                <span>Sen</span>
                <span>Sel</span>
                <span>Rab</span>
                <span>Kam</span>
                <span>Jum</span>
                <span>Sab</span>
                <span>Min</span>
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                {Array.from({ length: firstDayIndex }).map((_, i) => (
                  <span key={`empty-${i}`} className="p-1" />
                ))}

                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const isSelected = selectedDay === day;
                  return (
                    <button
                      key={day}
                      onClick={() => handleDateSelect(day)}
                      className={`h-7 w-7 mx-auto flex items-center justify-center rounded-full text-[10px] transition-colors ${
                        isSelected
                          ? "bg-[#2EB8A3] text-white font-bold"
                          : "hover:bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              {/* Close Button */}
              <button
                onClick={() => setShowCalendarModal(false)}
                className="w-full mt-3 py-1.5 text-center text-[11px] font-semibold text-neutral-500 hover:text-neutral-800"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TIME PICKER MODAL (Dynamic Start Time, Custom Input & Auto Calculate End Time) */}
        {/* ========================================================================= */}
        {showTimeModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="w-full max-w-[290px] bg-white rounded-2xl p-4 shadow-2xl animate-in zoom-in-95 duration-150 text-neutral-800">
              <h3 className="text-xs font-bold text-neutral-800 mb-1 text-center">
                Pilih Jam Mulai Layanan
              </h3>
              <p className="text-[10px] text-neutral-500 mb-2 text-center leading-tight">
                Total durasi: <strong>{totalDurationMinutes} Menit</strong>
              </p>

              {/* Slot Jam Cepat */}
              <div className="grid grid-cols-2 gap-2 my-2">
                {[
                  "09.00",
                  "11.00",
                  "13.30",
                  "15.00",
                  "17.00",
                  "19.30",
                ].map((startTime) => {
                  const endTime = calculateEndTime(startTime, totalDurationMinutes);
                  const isSelected = selectedStartTime === startTime;

                  return (
                    <button
                      key={startTime}
                      type="button"
                      onClick={() => {
                        setSelectedStartTime(startTime);
                        setShowTimeModal(false);
                      }}
                      className={`py-2 px-2 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-teal-50 border-[#0B5C52] text-[#0B5C52] ring-1 ring-[#0B5C52]"
                          : "border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      <span className="text-xs font-bold block">
                        {startTime} WIB
                      </span>
                      <span className="text-[9.5px] text-neutral-500 block mt-0.5">
                        s/d {endTime}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Input Jam Custom */}
              <div className="pt-2 border-t border-neutral-150">
                <label className="text-[10px] font-bold text-neutral-700 mb-1 block">
                  Atau Atur Jam Sendiri (Custom):
                </label>
                <div className="flex gap-2">
                  <input
                    type="time"
                    value={customTimeInput}
                    onChange={(e) => setCustomTimeInput(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 border border-neutral-300 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#086358]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customTimeInput) return;
                      // format "HH:MM" -> "HH.MM"
                      const formatted = customTimeInput.replace(":", ".");
                      setSelectedStartTime(formatted);
                      setShowTimeModal(false);
                      setCustomTimeInput("");
                    }}
                    className="px-3 py-1.5 bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Pilih
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowTimeModal(false)}
                className="w-full mt-2 py-1 text-center text-[11px] text-neutral-400 hover:text-neutral-700 cursor-pointer"
              >
                Batal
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

export default function DetailLayananPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white text-xs">Memuat...</div>}>
      <DetailLayananContent />
    </Suspense>
  );
}
