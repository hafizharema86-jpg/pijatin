"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Search, 
  X, 
  ShoppingBag, 
  Check, 
  Plus, 
  Clock, 
  User, 
  Sparkles 
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart } from "@/context/CartContext";

interface ServiceItem {
  id: string;
  title: string;
  desc: string;
  fullDesc: string;
  price: number;
  formattedPrice: string;
  priceDisplay: string;
  duration: string;
  imgUrl: string;
}

const ALL_SERVICES: ServiceItem[] = [
  {
    id: "1",
    title: "Full Body Massage",
    desc: "Pijat di seluruh bagian tubuh... Lihat selengkapnya",
    fullDesc: "Pijat relaksasi menyeluruh dari kepala hingga ujung kaki dengan minyak aromaterapi pilihan untuk melepas lelah, meredakan ketegangan otot, dan melancarkan peredaran darah.",
    price: 100000,
    formattedPrice: "Rp100.000",
    priceDisplay: "IDR 100k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "2",
    title: "Hot Stone Massage",
    desc: "Nikmati sensasi hangat yang... Lihat selengkapnya",
    fullDesc: "Terapi pijat menggunakan batu basal vulkanik hangat yang ditempatkan pada titik-titik energi tubuh untuk meredakan nyeri mendalam dan memberikan ketenangan batin.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "3",
    title: "Thai Massage",
    desc: "Berasal dari tradisi kuno di Thailand... Lihat selengkapnya",
    fullDesc: "Teknik pijat tradisional khas Thailand yang menggabungkan peregangan pasif dan tekanan terarah pada jalur energi untuk meningkatkan fleksibilitas dan vitalitas tubuh.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "4",
    title: "Traditional Massage",
    desc: "Kami menghormati warisan budaya pijat kuno... Lihat selengkapnya",
    fullDesc: "Warisan pijat nusantara dengan teknik urut dan pijat berirama yang efektif untuk mengatasi pegal linu, masuk angin, dan mengembalikan kesegaran alami tubuh.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "5",
    title: "Deep Tissue Massage",
    desc: "Teknik yang kuat ini fokus pada... Lihat selengkapnya",
    fullDesc: "Pijatan dengan tekanan intensif yang menargetkan lapisan otot terdalam dan jaringan ikat untuk memulihkan otot yang tegang kronis akibat aktivitas berat.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "6",
    title: "Swedish Massage",
    desc: "Kami menawarkan kombinasi yang sempurna... Lihat selengkapnya",
    fullDesc: "Kombinasi gerakan usapan lembut, remasan, dan gesekan ritmis yang bertujuan untuk meningkatkan sirkulasi oksigen dalam darah dan merilekskan seluruh sistem syaraf.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80",
  },
];

export default function LayananPage() {
  const router = useRouter();
  const { addToCart, totalCartCount } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  
  // Modal customization options
  const [selectedGender, setSelectedGender] = useState<"Laki-Laki" | "Perempuan">("Laki-Laki");
  const [selectedDuration, setSelectedDuration] = useState<string>("60menit");
  const [toastMessage, setToastMessage] = useState("");

  const filteredServices = useMemo(() => {
    if (!searchQuery.trim()) return ALL_SERVICES;
    const query = searchQuery.toLowerCase();
    return ALL_SERVICES.filter(
      (s) =>
        s.title.toLowerCase().includes(query) ||
        s.desc.toLowerCase().includes(query) ||
        s.fullDesc.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const handleOpenDetail = (service: ServiceItem) => {
    router.push(`/detail-layanan?id=${service.id}`);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 2800);
  };

  const handleAddToCart = () => {
    if (!selectedService) return;
    
    addToCart({
      serviceId: selectedService.id,
      title: selectedService.title,
      therapistGender: selectedGender,
      duration: selectedDuration,
      price: selectedService.price,
      formattedPrice: selectedService.formattedPrice,
      quantity: 1,
      imageUrl: selectedService.imgUrl,
    });

    showToast(`"${selectedService.title}" berhasil ditambahkan ke keranjang!`);
    setSelectedService(null);
  };

  const handleOrderDirectly = () => {
    if (!selectedService) return;
    
    addToCart({
      serviceId: selectedService.id,
      title: selectedService.title,
      therapistGender: selectedGender,
      duration: selectedDuration,
      price: selectedService.price,
      formattedPrice: selectedService.formattedPrice,
      quantity: 1,
      imageUrl: selectedService.imgUrl,
    });

    setSelectedService(null);
    router.push("/keranjang");
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Dark Teal Header Bar */}
        <div className="bg-[#086358] text-white shrink-0 transition-all">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Top Header Navigation */}
          <div className="pt-2 pb-3 px-4 flex items-center justify-between">
            <div className="flex items-center">
              <Link
                href="/"
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center"
                aria-label="Kembali ke Beranda"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </Link>
              <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
                Layanan
              </h1>
            </div>

            <div className="flex items-center gap-2">
              {/* Search Toggle Icon */}
              <button
                onClick={() => setIsSearchOpen((prev) => !prev)}
                className={`p-1.5 rounded-full active:scale-95 transition-all ${
                  isSearchOpen ? "bg-white/20 text-white" : "text-white/90 hover:text-white"
                }`}
                aria-label="Cari Layanan"
              >
                <Search className="w-5 h-5 stroke-[2.2]" />
              </button>

              {/* Shopping Bag Icon with Badge */}
              <Link
                href="/keranjang"
                className="relative p-1.5 text-white/90 hover:text-white active:scale-95 transition-all"
                aria-label="Keranjang"
              >
                <ShoppingBag className="w-5 h-5 stroke-[2]" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                    {totalCartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Search Bar matching Screen 3 */}
          {isSearchOpen && (
            <div className="px-4 pb-3 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari Layanan"
                  autoFocus
                  className="w-full h-9 pl-3.5 pr-9 bg-white text-neutral-800 text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2EB8A3] shadow-inner placeholder:text-neutral-400 font-medium"
                />
                <div className="absolute right-3 flex items-center text-neutral-400">
                  {searchQuery ? (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="p-0.5 hover:text-neutral-600 active:scale-90"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : (
                    <Search className="w-4 h-4 text-neutral-400" />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Services Grid Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 pb-20">
          {filteredServices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-neutral-500">
              <Search className="w-10 h-10 text-neutral-300 mb-2 stroke-[1.5]" />
              <p className="text-xs font-semibold text-neutral-700">
                Layanan tidak ditemukan
              </p>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Coba gunakan kata kunci pencarian yang lain
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  onClick={() => handleOpenDetail(service)}
                  className="relative rounded-2xl overflow-hidden h-[185px] shadow-sm cursor-pointer group active:scale-[0.98] transition-transform bg-neutral-900"
                >
                  {/* Service Photo Background */}
                  <img
                    src={service.imgUrl}
                    alt={service.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Gradient Overlay for Readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#063F38]/95 via-[#063F38]/50 to-transparent" />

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
                        {service.priceDisplay}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Toast Notification */}
        {toastMessage && (
          <div className="absolute bottom-6 inset-x-4 z-40 bg-neutral-900/95 text-white px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between shadow-lg backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2 duration-200">
            <span className="truncate pr-2">{toastMessage}</span>
            <Link
              href="/keranjang"
              className="text-[#2EB8A3] font-bold text-[11px] hover:underline shrink-0"
            >
              Lihat
            </Link>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SERVICE DETAIL & CUSTOMIZATION MODAL */}
        {/* ========================================================================= */}
        {selectedService && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-5 animate-in fade-in duration-200">
            <div className="relative w-full max-w-[360px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl flex flex-col animate-in slide-in-from-bottom-5 duration-200 max-h-[85vh] overflow-y-auto">
              
              {/* Header Close */}
              <button
                onClick={() => setSelectedService(null)}
                className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-neutral-700 active:scale-95 rounded-full hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Service Thumbnail */}
              <div className="w-full h-36 rounded-2xl overflow-hidden relative mb-3.5 bg-neutral-100">
                <img
                  src={selectedService.imgUrl}
                  alt={selectedService.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 bg-[#086358]/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-[10px] font-bold">
                  {selectedService.priceDisplay}
                </div>
              </div>

              {/* Title & Description */}
              <h3 className="text-sm font-bold text-neutral-800">
                {selectedService.title}
              </h3>
              <p className="text-[11px] text-neutral-600 mt-1 leading-relaxed">
                {selectedService.fullDesc}
              </p>

              {/* Gender Preference */}
              <div className="mt-4">
                <label className="text-[11px] font-bold text-neutral-700 block mb-1.5">
                  Pilih Gender Terapis
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedGender("Laki-Laki")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                      selectedGender === "Laki-Laki"
                        ? "bg-teal-50 border-[#0B5C52] text-[#0B5C52]"
                        : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    {selectedGender === "Laki-Laki" && <Check className="w-3.5 h-3.5" />}
                    Laki-Laki
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedGender("Perempuan")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                      selectedGender === "Perempuan"
                        ? "bg-teal-50 border-[#0B5C52] text-[#0B5C52]"
                        : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    {selectedGender === "Perempuan" && <Check className="w-3.5 h-3.5" />}
                    Perempuan
                  </button>
                </div>
              </div>

              {/* Duration Options */}
              <div className="mt-3.5">
                <label className="text-[11px] font-bold text-neutral-700 block mb-1.5">
                  Durasi Pijat
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDuration("60menit")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                      selectedDuration === "60menit"
                        ? "bg-teal-50 border-[#0B5C52] text-[#0B5C52]"
                        : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    {selectedDuration === "60menit" && <Check className="w-3.5 h-3.5" />}
                    60 Menit
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDuration("90menit")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                      selectedDuration === "90menit"
                        ? "bg-teal-50 border-[#0B5C52] text-[#0B5C52]"
                        : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    {selectedDuration === "90menit" && <Check className="w-3.5 h-3.5" />}
                    90 Menit (+50k)
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-neutral-100 flex gap-2">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-2.5 bg-white border border-[#0B5C52] text-[#0B5C52] text-xs font-bold rounded-xl hover:bg-teal-50 active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Keranjang
                </button>
                <button
                  onClick={handleOrderDirectly}
                  className="flex-1 py-2.5 bg-[#0B5C52] hover:bg-[#08473f] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  Pesan Sekarang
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

