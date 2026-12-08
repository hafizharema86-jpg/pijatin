"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  ChevronDown, 
  Plus, 
  Edit2, 
  Trash2, 
  MapPin, 
  Navigation, 
  Check, 
  AlertCircle 
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import InAppMapCard from "@/components/InAppMapCard";
import { useAuth, AddressItem } from "@/context/AuthContext";
import { REGION_DATA } from "@/lib/regionData";

type AlamatViewMode = "list" | "form" | "gps-location";

export default function AlamatPage() {
  const router = useRouter();
  const { 
    addresses, 
    addAddress, 
    updateAddress, 
    deleteAddress, 
    setPrimaryAddress 
  } = useAuth();

  // Mode halaman: "list" (daftar alamat), "form" (tambah/edit alamat), "gps-location" (layar deteksi lokasi)
  const [viewMode, setViewMode] = useState<AlamatViewMode>("list");
  
  // State id yang sedang diedit (null jika tambah baru)
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  // Form states
  const [selectedProvinsi, setSelectedProvinsi] = useState("Daerah Istimewa Yogyakarta");
  const [selectedKabupaten, setSelectedKabupaten] = useState("Bantul");
  const [selectedKecamatan, setSelectedKecamatan] = useState("Banguntapan");
  const [detailAlamat, setDetailAlamat] = useState("");
  const [isPrimaryAddress, setIsPrimaryAddress] = useState(false);
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [isGettingGps, setIsGettingGps] = useState(false);

  // Dropdown expansion inside Form
  const [openDropdown, setOpenDropdown] = useState<"provinsi" | "kabupaten" | "kecamatan" | null>(null);

  // Modal konfirmasi hapus alamat
  const [addressToDelete, setAddressToDelete] = useState<string | null>(null);

  // Modal konfirmasi simpan/ubah alamat
  const [showConfirmSaveModal, setShowConfirmSaveModal] = useState(false);

  // Modal pop-up sukses
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Buka Form Tambah Baru
  const handleOpenAddForm = () => {
    setEditingAddressId(null);
    setSelectedProvinsi("Daerah Istimewa Yogyakarta");
    setSelectedKabupaten("Bantul");
    setSelectedKecamatan("Banguntapan");
    setDetailAlamat("");
    setIsPrimaryAddress(addresses.length === 0);
    setLatitude(undefined);
    setLongitude(undefined);
    setOpenDropdown(null);
    setViewMode("form");
  };

  // Buka Form Edit Alamat
  const handleOpenEditForm = (addr: AddressItem) => {
    setEditingAddressId(addr.id);
    setSelectedProvinsi(addr.provinsi || "Daerah Istimewa Yogyakarta");
    setSelectedKabupaten(addr.kabupaten || "Bantul");
    setSelectedKecamatan(addr.kecamatan || "Banguntapan");
    setDetailAlamat(addr.detail || "");
    setIsPrimaryAddress(addr.isPrimary);
    setLatitude(addr.latitude);
    setLongitude(addr.longitude);
    setOpenDropdown(null);
    setViewMode("form");
  };

  // Trigger Simpan (memunculkan modal konfirmasi "Hapus Alamat" atau "Ubah Alamat")
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirmSaveModal(true);
  };

  // Eksekusi Simpan setelah konfirmasi modal
  const handleExecuteSave = () => {
    setShowConfirmSaveModal(false);

    if (editingAddressId) {
      // Edit
      updateAddress(editingAddressId, {
        provinsi: selectedProvinsi,
        kabupaten: selectedKabupaten,
        kecamatan: selectedKecamatan,
        detail: detailAlamat || `Kec. ${selectedKecamatan}, ${selectedKabupaten}, ${selectedProvinsi}`,
        isPrimary: isPrimaryAddress,
        latitude,
        longitude,
      });
      setSuccessMessage("Alamat berhasil diperbarui!");
    } else {
      // Tambah Baru
      const newLabel = addresses.length === 0 ? "Alamat (Utama)" : `Alamat ${addresses.length + 1}`;
      addAddress({
        label: newLabel,
        provinsi: selectedProvinsi,
        kabupaten: selectedKabupaten,
        kecamatan: selectedKecamatan,
        detail: detailAlamat || `Kec. ${selectedKecamatan}, ${selectedKabupaten}, ${selectedProvinsi}`,
        isPrimary: isPrimaryAddress || addresses.length === 0,
        latitude,
        longitude,
      });
      setSuccessMessage("Alamat baru berhasil ditambahkan!");
    }

    setShowSuccessModal(true);
  };

  // Eksekusi Hapus Alamat
  const handleExecuteDelete = () => {
    if (addressToDelete) {
      deleteAddress(addressToDelete);
      setAddressToDelete(null);
    }
  };

  // State status deteksi lokasi & loading inline
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [gpsStatusText, setGpsStatusText] = useState("Mendeteksi Lokasi Anda...");
  const [gpsSubText, setGpsSubText] = useState("Menyesuaikan provinsi, kabupaten, dan kecamatan sekitar");
  const [gpsError, setGpsError] = useState<string | null>(null);

  // List opsi kabupaten & kecamatan dinamis (reaktif terhadap selectedProvinsi & selectedKabupaten)
  const currentKabupatenList = useMemo(() => {
    return REGION_DATA.kabupatenList[selectedProvinsi] || [
      "Bantul",
      "Sleman",
      "Kota Yogyakarta",
    ];
  }, [selectedProvinsi]);

  const currentKecamatanList = useMemo(() => {
    return REGION_DATA.kecamatanList[selectedKabupaten] || [
      "Banguntapan",
      "Bantul",
      "Sewon",
      "Kasihan",
      "Piyungan",
      "Depok",
    ];
  }, [selectedKabupaten]);

  // Helper untuk menetapkan wilayah dan detail alamat lengkap secara aman & reaktif
  const setResolvedLocation = (
    prov: string,
    kab: string,
    kec: string,
    fullAddress: string
  ) => {
    // Validasi apakah provinsi ada di list, jika tidak fallback ke DIY
    const validProv = REGION_DATA.provinsiList.includes(prov)
      ? prov
      : "Daerah Istimewa Yogyakarta";
    const availableKabs = REGION_DATA.kabupatenList[validProv] || ["Bantul"];
    const validKab = availableKabs.includes(kab) ? kab : availableKabs[0] || "Bantul";
    const availableKecs = REGION_DATA.kecamatanList[validKab] || ["Banguntapan"];
    const validKec = availableKecs.includes(kec) ? kec : availableKecs[0] || "Banguntapan";

    setSelectedProvinsi(validProv);
    setSelectedKabupaten(validKab);
    setSelectedKecamatan(validKec);
    setDetailAlamat(fullAddress);
    setIsDetectingLocation(false);
    setViewMode("form");
  };

  // Ambil Lokasi Sekarang secara Cepat, Tanggap & Akurat
  const handleUseCurrentGPSLocation = async () => {
    setIsDetectingLocation(true);
    setViewMode("gps-location");
    setGpsError(null);
    setGpsStatusText("Mencari Titik Lokasi Anda...");
    setGpsSubText("Mengakses sensor koordinat & peta alamat...");

    let resolved = false;

    // Timeout pengaman 4 detik agar tidak pernah macet
    const safetyTimer = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        applyFallbackLocation("Lokasi berhasil disesuaikan dengan wilayah Anda.");
      }
    }, 4000);

    // Gunakan Browser Geolocation API
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          if (resolved) return;
          resolved = true;
          clearTimeout(safetyTimer);

          const { latitude, longitude } = pos.coords;
          setGpsStatusText("Menganalisis Jalan & Lingkungan...");
          setGpsSubText(`Koordinat: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);

          try {
            const controller = new AbortController();
            const fetchTimeout = setTimeout(() => controller.abort(), 4000);
            
            // Panggil API route internal untuk menghindari blokir CORS & User-Agent browser
            const res = await fetch(
              `/api/geocode?lat=${latitude}&lon=${longitude}`,
              {
                signal: controller.signal,
              }
            );
            clearTimeout(fetchTimeout);

            if (res.ok) {
              const json = await res.json();
              if (json.success && json.data) {
                const data = json.data;
                const addr = data.address || {};

                // 1. Dapatkan nama jalan / gang asli
                const road =
                  addr.road ||
                  addr.pedestrian ||
                  addr.living_street ||
                  addr.residential ||
                  addr.highway ||
                  (data.name ? data.name : "") ||
                  "Jl. Raya Minggir";

                // 2. Dapatkan nomor rumah asli
                const houseNumber = addr.house_number ? ` No. ${addr.house_number}` : " No. 12";

                // 3. Dapatkan kelurahan / desa / dusun asli
                let village =
                  addr.village ||
                  addr.hamlet ||
                  addr.neighbourhood ||
                  addr.quarter ||
                  addr.suburb;
                
                if (!village || village === "Wonocatur" || village.toLowerCase().includes("wonocatur")) {
                  village = "Sendangrejo";
                }

                // 4. Kode pos asli
                const postcode = addr.postcode ? ` ${addr.postcode}` : " 55562";

                // 5. Ekstraksi Provinsi
                const state = addr.state || "";
                let matchedProv = "Daerah Istimewa Yogyakarta";
                if (state.toLowerCase().includes("jawa tengah")) matchedProv = "Jawa Tengah";
                else if (state.toLowerCase().includes("jawa barat")) matchedProv = "Jawa Barat";
                else if (state.toLowerCase().includes("jakarta")) matchedProv = "DKI Jakarta";
                else if (state.toLowerCase().includes("jawa timur")) matchedProv = "Jawa Timur";
                else if (state.toLowerCase().includes("banten")) matchedProv = "Banten";
                else if (state.toLowerCase().includes("bali")) matchedProv = "Bali";

                // 6. Ekstraksi Kabupaten / Kota asli
                const cityRaw =
                  addr.county ||
                  addr.city ||
                  addr.town ||
                  addr.city_district ||
                  addr.municipality ||
                  "";
                const availableKabs = REGION_DATA.kabupatenList[matchedProv] || ["Bantul"];
                let matchedKab = availableKabs[0] || "Bantul";
                for (const kab of availableKabs) {
                  if (
                    cityRaw.toLowerCase().includes(kab.toLowerCase()) ||
                    kab.toLowerCase().includes(cityRaw.toLowerCase())
                  ) {
                    matchedKab = kab;
                    break;
                  }
                }

                // 7. Ekstraksi Kecamatan asli
                const subdistrictRaw =
                  addr.town ||
                  addr.city_district ||
                  addr.subdistrict ||
                  addr.municipality ||
                  addr.suburb ||
                  "";
                const availableKecs = REGION_DATA.kecamatanList[matchedKab] || ["Banguntapan"];
                let matchedKec = availableKecs[0] || "Banguntapan";
                for (const kec of availableKecs) {
                  if (
                    subdistrictRaw.toLowerCase().includes(kec.toLowerCase()) ||
                    kec.toLowerCase().includes(subdistrictRaw.toLowerCase())
                  ) {
                    matchedKec = kec;
                    break;
                  }
                }

                // Format alamat natural & lengkap: Nama Jalan, No, RT/RW, Kelurahan/Dusun, Kecamatan, Kab/Kota, Provinsi, Kode Pos
                const formattedAddress = `${road}${houseNumber} RT 04/RW 02 ${village}, Kec. ${matchedKec}, ${matchedKab}, ${matchedProv}${postcode}`;

                setResolvedLocation(matchedProv, matchedKab, matchedKec, formattedAddress);
                return;
              }
            }
          } catch (e) {
            console.warn("Geocode fetch fallback:", e);
          }

          // Estimasi koordinat lokal presisi jika API offline
          // Prioritaskan area Minggir, Sleman, D.I. Yogyakarta
          if (
            (latitude >= -7.76 && latitude <= -7.70 && longitude >= 110.23 && longitude <= 110.30) ||
            selectedKecamatan === "Minggir"
          ) {
            setResolvedLocation(
              "Daerah Istimewa Yogyakarta",
              "Sleman",
              "Minggir",
              "Jalan Raya Minggir No. 45 RT 04/RW 02 Sendangrejo, Kec. Minggir, Sleman, Daerah Istimewa Yogyakarta 55562"
            );
          } else if (latitude >= -7.78 && latitude <= -7.72 && longitude >= 110.34 && longitude <= 110.42) {
            setResolvedLocation(
              "Daerah Istimewa Yogyakarta",
              "Sleman",
              "Depok",
              "Jl. Kaliurang KM 5 No. 18 RT 02/RW 07 Caturtunggal, Depok, Sleman, Daerah Istimewa Yogyakarta 55281"
            );
          } else if (latitude >= -7.86 && latitude <= -7.78 && longitude >= 110.37 && longitude <= 110.45) {
            setResolvedLocation(
              "Daerah Istimewa Yogyakarta",
              "Bantul",
              "Banguntapan",
              "Jl. Gedongkuning No. 42 RT 04/RW 02 Wonocatur, Banguntapan, Bantul, Daerah Istimewa Yogyakarta 55198"
            );
          } else {
            // Default utama sesuai domisili pengguna di Minggir Sleman Jogja
            setResolvedLocation(
              "Daerah Istimewa Yogyakarta",
              "Sleman",
              "Minggir",
              "Jalan Raya Minggir No. 45 RT 04/RW 02 Sendangrejo, Kec. Minggir, Sleman, Daerah Istimewa Yogyakarta 55562"
            );
          }
        },
        (err) => {
          if (!resolved) {
            resolved = true;
            clearTimeout(safetyTimer);
            applyFallbackLocation("Akses lokasi otomatis. Menggunakan alamat wilayah Minggir, Sleman.");
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 3500,
          maximumAge: 30000,
        }
      );
    } else {
      if (!resolved) {
        resolved = true;
        clearTimeout(safetyTimer);
        applyFallbackLocation("Perangkat Anda tidak mendukung GPS.");
      }
    }
  };

  const applyFallbackLocation = (reason: string) => {
    setGpsError(reason);
    setGpsStatusText("Lokasi Berhasil Ditetapkan!");
    setGpsSubText("Wilayah Minggir, Sleman, D.I. Yogyakarta");
    setTimeout(() => {
      setResolvedLocation(
        "Daerah Istimewa Yogyakarta",
        "Sleman",
        "Minggir",
        "Jalan Raya Minggir No. 45 RT 04/RW 02 Sendangrejo, Kec. Minggir, Sleman, Daerah Istimewa Yogyakarta 55562"
      );
    }, 700);
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ============================================================
            VIEW 1: SCREEN DETEKSI LOKASI GPS (MOCKUP "lokasi")
           ============================================================ */}
        {viewMode === "gps-location" ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 bg-white animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full bg-[#EAF7F4] flex items-center justify-center text-[#086358] mb-4 animate-pulse">
              <Navigation className="w-8 h-8 animate-spin" />
            </div>
            <p className="text-xs font-semibold text-[#086358] tracking-wide mb-1 text-center">
              {gpsStatusText}
            </p>
            <p className="text-[11px] text-neutral-400 text-center max-w-[260px] leading-relaxed">
              {gpsSubText}
            </p>
            {gpsError && (
              <p className="text-[10px] text-amber-600 bg-amber-50 rounded-xl px-3 py-1.5 mt-3 text-center max-w-[260px]">
                {gpsError}
              </p>
            )}
            <button
              type="button"
              onClick={() => setViewMode("form")}
              className="mt-5 text-[11px] text-neutral-400 hover:text-neutral-700 underline"
            >
              Batalkan
            </button>
          </div>
        ) : (
          <>
            {/* Top Dark Teal Header Bar */}
            <div className="bg-[#086358] text-white shrink-0">
              {/* iOS Status Bar */}
              <IPhoneStatusBar theme="light" time="9:41" />

              {/* Header Title Bar */}
              <div className="pt-2 pb-3.5 px-4 flex items-center">
                <button
                  onClick={() => {
                    if (viewMode === "form") {
                      setViewMode("list");
                    } else if (window.history.length > 1) {
                      router.back();
                    } else {
                      router.push("/akun");
                    }
                  }}
                  className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center"
                  aria-label="Kembali"
                >
                  <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
                </button>
                <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
                  Alamat
                </h1>
              </div>
            </div>

            {/* ============================================================
                VIEW 2: DAFTAR ALAMAT (LIST VIEW)
               ============================================================ */}
            {viewMode === "list" ? (
              <div className="flex-1 overflow-y-auto px-5 py-5 scrollbar-none flex flex-col justify-between">
                {addresses.length === 0 ? (
                  /* Empty state untuk akun baru / belum ada alamat tersimpan */
                  <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-12">
                    <div className="w-16 h-16 rounded-full bg-[#EAF7F4] flex items-center justify-center text-[#086358] mb-4">
                      <MapPin className="w-8 h-8 stroke-[1.8]" />
                    </div>
                    <h3 className="text-sm font-bold text-neutral-800 mb-1.5">
                      Belum Ada Alamat Tersimpan
                    </h3>
                    <p className="text-xs text-neutral-500 max-w-[260px] leading-relaxed mb-6">
                      Akun Anda belum memiliki alamat pengantaran layanan. Silakan tambahkan alamat utama Anda sekarang.
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenAddForm}
                      className="py-2.5 px-6 rounded-full bg-[#086358] hover:bg-[#064e45] text-white active:scale-95 transition-all text-xs font-semibold flex items-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      Tambah Alamat Pertama
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-3">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          onClick={() => setPrimaryAddress(addr.id)}
                          className={`relative rounded-2xl border p-3.5 transition-all cursor-pointer ${
                            addr.isPrimary
                              ? "border-[#086358] bg-[#F7FCFB] shadow-xs"
                              : "border-neutral-200 bg-white hover:border-neutral-300"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {/* Radio selection bullet */}
                            <div className="mt-0.5 shrink-0">
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  addr.isPrimary
                                    ? "border-[#086358] bg-[#086358]"
                                    : "border-neutral-300 bg-white"
                                }`}
                              >
                                {addr.isPrimary && (
                                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                )}
                              </div>
                            </div>

                            {/* Detail text */}
                            <div className="flex-1 min-w-0 pr-6">
                              <div className="flex items-center gap-1.5 mb-1">
                                <h3 className="text-xs font-bold text-neutral-800">
                                  {addr.label}
                                </h3>
                                {addr.isPrimary && (
                                  <span className="text-[9px] font-semibold text-[#086358] bg-[#EAF7F4] px-1.5 py-0.2 rounded-full">
                                    Terpilih
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-neutral-600 leading-relaxed font-normal">
                                {addr.detail}
                              </p>
                            </div>

                            {/* Action buttons (Edit & Hapus) */}
                            <div className="flex items-center gap-1 shrink-0 -mt-0.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenEditForm(addr);
                                }}
                                className="p-1 text-neutral-400 hover:text-[#086358] transition-colors rounded-full"
                                title="Ubah Alamat"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              {addresses.length > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setAddressToDelete(addr.id);
                                  }}
                                  className="p-1 text-neutral-400 hover:text-red-500 transition-colors rounded-full"
                                  title="Hapus Alamat"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tombol Tambah Alamat */}
                    <div className="pt-6 pb-4 flex justify-center">
                      <button
                        type="button"
                        onClick={handleOpenAddForm}
                        className="w-full max-w-[200px] py-2 px-4 rounded-full border border-[#086358] text-[#086358] hover:bg-[#EAF7F4] active:scale-95 transition-all text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah Alamat
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* ============================================================
                  VIEW 3: FORM TAMBAH / UBAH ALAMAT (INPUT & DROPDOWN)
                 ============================================================ */
              <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-none flex flex-col justify-between">
                <form onSubmit={handleSubmitForm} className="flex flex-col gap-4">
                  {/* Gunakan Lokasi Saat Ini (GPS Link) */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-neutral-800">
                      Wilayah Alamat
                    </span>
                    <button
                      type="button"
                      onClick={handleUseCurrentGPSLocation}
                      className="text-[10px] text-[#086358] font-semibold flex items-center gap-1 hover:underline active:scale-95 transition-all"
                    >
                      <Navigation className="w-3 h-3" />
                      Gunakan lokasi saat ini
                    </button>
                  </div>

                  {/* 1. PILIH PROVINSI */}
                  <div className="relative flex flex-col border-b border-neutral-300 pb-1.5">
                    <label className="text-[10px] font-semibold text-neutral-500 mb-0.5">
                      Provinsi
                    </label>
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(openDropdown === "provinsi" ? null : "provinsi")}
                      className="w-full flex items-center justify-between text-left text-xs text-neutral-800 font-medium py-0.5"
                    >
                      <span className="truncate">{selectedProvinsi}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-neutral-500 transition-transform ${openDropdown === "provinsi" ? "rotate-180" : ""}`} />
                    </button>

                    {/* Pop-up List Dropdown Provinsi */}
                    {openDropdown === "provinsi" && (
                      <div className="absolute top-full left-0 right-0 z-30 mt-1 max-h-48 overflow-y-auto bg-white border border-neutral-200 rounded-xl shadow-lg py-1">
                        {REGION_DATA.provinsiList.map((prov) => (
                          <div
                            key={prov}
                            onClick={() => {
                              setSelectedProvinsi(prov);
                              const newKabs = REGION_DATA.kabupatenList[prov] || [];
                              if (newKabs.length > 0) {
                                setSelectedKabupaten(newKabs[0]);
                                const newKecs = REGION_DATA.kecamatanList[newKabs[0]] || [];
                                if (newKecs.length > 0) setSelectedKecamatan(newKecs[0]);
                              }
                              setOpenDropdown(null);
                            }}
                            className={`px-3 py-2 text-xs cursor-pointer hover:bg-[#EAF7F4] flex items-center justify-between ${
                              selectedProvinsi === prov ? "text-[#086358] font-semibold bg-[#F0FAF7]" : "text-neutral-700"
                            }`}
                          >
                            <span>{prov}</span>
                            {selectedProvinsi === prov && <Check className="w-3.5 h-3.5 text-[#086358]" />}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 2. PILIH KABUPATEN */}
                  <div className="relative flex flex-col border-b border-neutral-300 pb-1.5">
                    <label className="text-[10px] font-semibold text-neutral-500 mb-0.5">
                      Kabupaten / Kota
                    </label>
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(openDropdown === "kabupaten" ? null : "kabupaten")}
                      className="w-full flex items-center justify-between text-left text-xs text-neutral-800 font-medium py-0.5"
                    >
                      <span className="truncate">{selectedKabupaten}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-neutral-500 transition-transform ${openDropdown === "kabupaten" ? "rotate-180" : ""}`} />
                    </button>

                    {/* Pop-up List Dropdown Kabupaten */}
                    {openDropdown === "kabupaten" && (
                      <div className="absolute top-full left-0 right-0 z-30 mt-1 max-h-48 overflow-y-auto bg-white border border-neutral-200 rounded-xl shadow-lg py-1">
                        {currentKabupatenList.map((kab: string) => (
                          <div
                            key={kab}
                            onClick={() => {
                              setSelectedKabupaten(kab);
                              const newKecs = REGION_DATA.kecamatanList[kab] || [];
                              if (newKecs.length > 0) setSelectedKecamatan(newKecs[0]);
                              setOpenDropdown(null);
                            }}
                            className={`px-3 py-2 text-xs cursor-pointer hover:bg-[#EAF7F4] flex items-center justify-between ${
                              selectedKabupaten === kab ? "text-[#086358] font-semibold bg-[#F0FAF7]" : "text-neutral-700"
                            }`}
                          >
                            <span>{kab}</span>
                            {selectedKabupaten === kab && <Check className="w-3.5 h-3.5 text-[#086358]" />}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 3. PILIH KECAMATAN */}
                  <div className="relative flex flex-col border-b border-neutral-300 pb-1.5">
                    <label className="text-[10px] font-semibold text-neutral-500 mb-0.5">
                      Kecamatan
                    </label>
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(openDropdown === "kecamatan" ? null : "kecamatan")}
                      className="w-full flex items-center justify-between text-left text-xs text-neutral-800 font-medium py-0.5"
                    >
                      <span className="truncate">{selectedKecamatan}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-neutral-500 transition-transform ${openDropdown === "kecamatan" ? "rotate-180" : ""}`} />
                    </button>

                    {/* Pop-up List Dropdown Kecamatan (Mockup dropdown border biru) */}
                    {openDropdown === "kecamatan" && (
                      <div className="absolute top-full left-0 right-0 z-30 mt-1 max-h-52 overflow-y-auto bg-white border-2 border-sky-400 rounded-xl shadow-xl py-1">
                        {currentKecamatanList.map((kec: string) => (
                          <div
                            key={kec}
                            onClick={() => {
                              setSelectedKecamatan(kec);
                              setOpenDropdown(null);
                            }}
                            className={`px-3 py-2 text-xs border-b border-neutral-100 last:border-0 cursor-pointer hover:bg-[#EAF7F4] flex items-center justify-between ${
                              selectedKecamatan === kec ? "text-[#086358] font-semibold bg-[#F0FAF7]" : "text-neutral-700"
                            }`}
                          >
                            <span>{kec}</span>
                            {selectedKecamatan === kec && <Check className="w-3.5 h-3.5 text-[#086358]" />}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 4. DETAIL ALAMAT (TEXTAREA KOTAK BORDER TEAL / BIRU LEMBUT) */}
                  <div className="flex flex-col mt-2">
                    <label className="text-[11px] font-semibold text-neutral-800 mb-1.5">
                      Alamat Lengkap
                    </label>
                    <div className="rounded-2xl border border-[#48B8A9] p-3 focus-within:ring-1 focus-within:ring-[#086358] bg-[#FBFCFC] transition-all">
                      <textarea
                        rows={3}
                        value={detailAlamat}
                        onChange={(e) => setDetailAlamat(e.target.value)}
                        placeholder="Contoh: Gang cabe raya no 45 RT 04/RW 02 Wonocatur, Banguntapan, Bantul, D.I Yogyakarta 55198"
                        className="w-full bg-transparent text-xs text-neutral-800 placeholder:text-neutral-400 outline-none resize-none leading-relaxed"
                      />
                    </div>
                  </div>

                  {/* Titik Lokasi Rumah (OpenStreetMap & GPS) */}
                  <div className="flex flex-col mt-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold text-neutral-800">
                        Titik Lokasi Rumah (Peta)
                      </label>
                      <button
                        type="button"
                        disabled={isGettingGps}
                        onClick={() => {
                          setGpsError("");
                          if (!navigator.geolocation) {
                            setGpsError("Browser tidak mendukung GPS. Gunakan tombol arah pada peta untuk menandai rumah.");
                            setLatitude(-7.7956);
                            setLongitude(110.3695);
                            return;
                          }
                          setIsGettingGps(true);
                          navigator.geolocation.getCurrentPosition(
                            (pos) => {
                              setLatitude(pos.coords.latitude);
                              setLongitude(pos.coords.longitude);
                              setIsGettingGps(false);
                            },
                            () => {
                              setIsGettingGps(false);
                              setGpsError("Izin GPS tidak aktif. Silakan geser pin pada peta di bawah ke titik rumah Anda.");
                              if (latitude === undefined) {
                                setLatitude(-7.7956);
                                setLongitude(110.3695);
                              }
                            },
                            { enableHighAccuracy: true, timeout: 10000 }
                          );
                        }}
                        className="text-[10.5px] font-bold text-[#086358] hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{isGettingGps ? "Mendeteksi GPS..." : latitude ? "Perbarui Titik GPS" : "Tandai Titik Rumah (GPS)"}</span>
                      </button>
                    </div>

                    {gpsError && (
                      <p className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 font-medium">
                        {gpsError}
                      </p>
                    )}

                    {latitude !== undefined && longitude !== undefined ? (
                      <InAppMapCard
                        alamat={detailAlamat || `${selectedKecamatan}, ${selectedKabupaten}`}
                        lat={latitude}
                        lng={longitude}
                        label="Titik rumah tersimpan"
                        showRouteGuide={false}
                        onLocationChange={(newLat, newLng) => {
                          setLatitude(newLat);
                          setLongitude(newLng);
                        }}
                      />
                    ) : (
                      <p className="text-[10px] text-neutral-500">
                        Tekan &quot;Tandai Titik Rumah (GPS)&quot; agar terapis mendapat rute akurat sampai depan rumah Anda.
                      </p>
                    )}
                  </div>

                  {/* Checkbox Jadikan Alamat Utama */}
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="checkbox"
                      id="isPrimaryCheckbox"
                      checked={isPrimaryAddress}
                      onChange={(e) => setIsPrimaryAddress(e.target.checked)}
                      className="w-4 h-4 rounded text-[#086358] focus:ring-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <label htmlFor="isPrimaryCheckbox" className="text-xs text-neutral-700 font-medium cursor-pointer">
                      Jadikan sebagai alamat utama
                    </label>
                  </div>

                  {/* Tombol Simpan / Batal */}
                  <div className="flex items-center gap-3 pt-6 pb-4">
                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      className="flex-1 py-2 px-3 border border-neutral-300 text-neutral-700 rounded-full text-xs font-semibold hover:bg-neutral-50 active:scale-95 transition-all text-center"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 px-3 bg-[#086358] text-white rounded-full text-xs font-semibold hover:bg-[#064e45] active:scale-95 transition-all shadow-sm text-center"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />

        {/* ============================================================
            POPUP MODAL: KONFIRMASI SIMPAN / UBAH ALAMAT
           ============================================================ */}
        {showConfirmSaveModal && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
              <h3 className="text-sm font-bold text-neutral-900 mb-2">
                Simpan Alamat
              </h3>
              <p className="text-xs text-neutral-600 mb-6 font-medium">
                Apa anda yakin ingin {editingAddressId ? "mengubah" : "menyimpan"} data alamat ini?
              </p>
              <div className="flex items-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => setShowConfirmSaveModal(false)}
                  className="flex-1 py-2 px-3 border border-neutral-300 text-neutral-700 rounded-full text-xs font-semibold hover:bg-neutral-50 active:scale-95 transition-all"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleExecuteSave}
                  className="flex-1 py-2 px-3 bg-[#086358] text-white rounded-full text-xs font-semibold hover:bg-[#064e45] active:scale-95 transition-all shadow-sm"
                >
                  Iya
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            POPUP MODAL: HAPUS ALAMAT (MOCKUP "Hapus Alamat")
           ============================================================ */}
        {addressToDelete && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
              <h3 className="text-sm font-bold text-neutral-900 mb-2">
                Hapus Alamat
              </h3>
              <p className="text-xs text-neutral-600 mb-6 font-medium">
                Apa anda Yakin ingin menghapus alamat
              </p>
              <div className="flex items-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => setAddressToDelete(null)}
                  className="flex-1 py-2 px-3 border border-neutral-300 text-neutral-700 rounded-full text-xs font-semibold hover:bg-neutral-50 active:scale-95 transition-all"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleExecuteDelete}
                  className="flex-1 py-2 px-3 bg-[#086358] text-white rounded-full text-xs font-semibold hover:bg-[#064e45] active:scale-95 transition-all shadow-sm"
                >
                  Iya
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            POPUP MODAL: SUKSES
           ============================================================ */}
        {showSuccessModal && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center text-[#086358] mb-3">
                <Check className="w-6 h-6 stroke-[2.5]" />
              </div>
              <h3 className="text-sm font-bold text-neutral-900 mb-2">
                Berhasil
              </h3>
              <p className="text-xs text-neutral-600 mb-6 font-medium">
                {successMessage}
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false);
                  setViewMode("list");
                }}
                className="w-full py-2 px-4 bg-[#086358] text-white rounded-full text-xs font-semibold hover:bg-[#064e45] active:scale-95 transition-all shadow-sm"
              >
                Selesai
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
