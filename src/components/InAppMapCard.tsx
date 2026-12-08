"use client";

import React, { useState } from "react";
import { Plus, Minus, Navigation, MapPin, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

interface InAppMapCardProps {
  alamat: string;
  lat?: number;
  lng?: number;
  label?: string;
  showRouteGuide?: boolean;
  onLocationChange?: (lat: number, lng: number) => void;
}

export default function InAppMapCard({
  alamat,
  lat: propLat,
  lng: propLng,
  label = "Titik Lokasi Klien",
  showRouteGuide = true,
  onLocationChange,
}: InAppMapCardProps) {
  const [zoomDelta, setZoomDelta] = useState<number>(0.002);
  const [myPos, setMyPos] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // Tentukan koordinat tujuan
  let targetLat = propLat ?? (alamat.toLowerCase().includes("minggir") ? -7.733569 : -7.7956);
  let targetLng = propLng ?? (alamat.toLowerCase().includes("minggir") ? 110.264435 : 110.3695);

  if (propLat === undefined && propLng === undefined && typeof window !== "undefined") {
    try {
      const savedAddr = localStorage.getItem("pijatin_addresses");
      if (savedAddr) {
        const parsed = JSON.parse(savedAddr);
        const primary = Array.isArray(parsed) ? parsed.find((a: any) => a.isPrimary) || parsed[0] : null;
        if (primary?.latitude && primary?.longitude) {
          targetLat = primary.latitude;
          targetLng = primary.longitude;
        }
      }
    } catch {
      // ignore
    }
  }

  // Hitung jarak Haversine jika lokasi saat ini tersedia
  const distanceKm = (() => {
    if (!myPos) return null;
    const R = 6371;
    const dLat = ((targetLat - myPos.lat) * Math.PI) / 180;
    const dLon = ((targetLng - myPos.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((myPos.lat * Math.PI) / 180) *
        Math.cos((targetLat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  })();

  const handleZoomIn = () => {
    setZoomDelta((prev) => Math.max(0.0004, Number((prev / 2).toFixed(5))));
  };

  const handleZoomOut = () => {
    setZoomDelta((prev) => Math.min(0.05, Number((prev * 2).toFixed(5))));
  };

  const handleGetRouteGuide = () => {
    if (!navigator.geolocation) {
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${targetLat},${targetLng}`,
        "_blank"
      );
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const curLat = pos.coords.latitude;
        const curLng = pos.coords.longitude;
        setMyPos({ lat: curLat, lng: curLng });
        setIsLocating(false);
        window.open(
          `https://www.google.com/maps/dir/?api=1&origin=${curLat},${curLng}&destination=${targetLat},${targetLng}&travelmode=driving`,
          "_blank"
        );
      },
      () => {
        setIsLocating(false);
        window.open(
          `https://www.google.com/maps/dir/?api=1&destination=${targetLat},${targetLng}`,
          "_blank"
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="rounded-2xl overflow-hidden border border-[#48B8A9]/60 bg-neutral-100 mt-1">
      <div className="relative">
        <iframe
          title={label}
          className="w-full h-40 border-0"
          loading="lazy"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${targetLng - zoomDelta}%2C${targetLat - zoomDelta}%2C${targetLng + zoomDelta}%2C${targetLat + zoomDelta}&layer=mapnik&marker=${targetLat}%2C${targetLng}`}
        />

        {/* Tombol Zoom In & Zoom Out */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 z-10">
          <button
            type="button"
            onClick={handleZoomIn}
            className="w-7 h-7 rounded-lg bg-white/95 hover:bg-white text-neutral-800 shadow-md border border-neutral-200 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Zoom In"
            title="Perbesar (Zoom In)"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="w-7 h-7 rounded-lg bg-white/95 hover:bg-white text-neutral-800 shadow-md border border-neutral-200 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            aria-label="Zoom Out"
            title="Perkecil (Zoom Out)"
          >
            <Minus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Kontrol Geser Pin Tepat ke Rumah (jika mode edit aktif) */}
        {onLocationChange && (
          <div className="absolute bottom-2 left-2 z-10 bg-white/95 rounded-xl p-1 shadow-md border border-neutral-200 grid grid-cols-3 gap-0.5 w-[74px]">
            <div />
            <button
              type="button"
              onClick={() => onLocationChange(targetLat + zoomDelta * 0.15, targetLng)}
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-teal-50 text-neutral-700 cursor-pointer"
              title="Geser Pin ke Utara"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => onLocationChange(targetLat, targetLng - zoomDelta * 0.15)}
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-teal-50 text-neutral-700 cursor-pointer"
              title="Geser Pin ke Barat"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="w-5 h-5 flex items-center justify-center text-[8px] font-bold text-[#086358]">
              PIN
            </div>
            <button
              type="button"
              onClick={() => onLocationChange(targetLat, targetLng + zoomDelta * 0.15)}
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-teal-50 text-neutral-700 cursor-pointer"
              title="Geser Pin ke Timur"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => onLocationChange(targetLat - zoomDelta * 0.15, targetLng)}
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-teal-50 text-neutral-700 cursor-pointer"
              title="Geser Pin ke Selatan"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <div />
          </div>
        )}
      </div>

      {/* Info Koordinat & Jarak */}
      <div className="px-3 py-1.5 bg-[#EAF7F4] text-[9.5px] text-[#086358] font-medium flex items-center justify-between">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3 shrink-0" />
          <span>{label}</span>
        </span>
        <span className="font-mono">
          {targetLat.toFixed(5)}, {targetLng.toFixed(5)}
        </span>
      </div>

      {distanceKm !== null && (
        <div className="px-3 py-1 bg-emerald-50 border-t border-emerald-100 text-[9.5px] text-emerald-800 font-semibold flex items-center justify-between">
          <span>Jarak dari lokasi Anda saat ini:</span>
          <span>~{distanceKm.toFixed(1)} km ({Math.max(2, Math.round(distanceKm * 3))} mnt)</span>
        </div>
      )}

      {/* Tombol Panduan Rute Lokasi Saat Ini -> Tujuan */}
      {showRouteGuide && (
        <button
          type="button"
          onClick={handleGetRouteGuide}
          disabled={isLocating}
          className="w-full py-2 px-3 bg-[#086358] hover:bg-[#064e45] text-white text-[10.5px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-70"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>{isLocating ? "Mendeteksi Lokasi Anda..." : "Panduan Rute (Lokasi Saya → Tujuan)"}</span>
        </button>
      )}
    </div>
  );
}
