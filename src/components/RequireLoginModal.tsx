"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface RequireLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RequireLoginModal({ isOpen, onClose }: RequireLoginModalProps) {
  const router = useRouter();

  if (!isOpen) return null;

  const handleLoginSekarang = () => {
    onClose();
    router.push("/login");
  };

  return (
    <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-5 animate-in fade-in duration-200">
      {/* Modal Box */}
      <div className="relative w-full max-w-[320px] bg-white rounded-3xl px-6 pt-5 pb-6 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
        
        {/* Tombol Back Abu-abu di Kiri Atas */}
        <button
          onClick={onClose}
          type="button"
          className="absolute left-4 top-4 p-1.5 text-neutral-400 hover:text-neutral-700 active:scale-95 transition-all cursor-pointer"
          aria-label="Tutup"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Ikon LOGIN Hijau dengan Pointer Kursor (Persis Frame 1261153634) */}
        <div className="mt-2 mb-3.5 flex flex-col items-center select-none">
          <div className="relative flex flex-col items-center">
            {/* User Avatar Circle */}
            <div className="w-13 h-13 rounded-full bg-[#18B8A6] flex items-center justify-center relative overflow-hidden shadow-2xs">
              <div className="w-4 h-4 rounded-full bg-white mb-2.5" />
              <div className="w-9 h-5 rounded-t-full bg-white absolute -bottom-0.5" />
            </div>

            {/* Teks LOGIN */}
            <span className="text-[#18B8A6] font-black text-[22px] tracking-wide mt-1 leading-none font-sans">
              LOGIN
            </span>

            {/* Pointer Arrow Kursor Hijau */}
            <div className="absolute -bottom-2 -right-3 transform rotate-[-12deg] drop-shadow-xs">
              <svg
                className="w-7 h-7 text-[#0D9488] fill-current"
                viewBox="0 0 24 24"
              >
                <path d="M4 2l6 17 2.8-6.2L19 10 4 2z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Pesan Teks Sesuai Gambar */}
        <p className="text-[11.5px] text-neutral-800 font-medium leading-relaxed px-1 mb-5">
          Silakan login terlebih dahulu untuk memesan pijatan favorit Anda dan rasakan pengalaman relaksasi yang tak terlupakan!
        </p>

        {/* Tombol Login Sekarang */}
        <button
          onClick={handleLoginSekarang}
          type="button"
          className="w-full max-w-[170px] h-9 bg-[#0B5C52] hover:bg-[#08473f] active:scale-95 text-white text-[12px] font-semibold rounded-lg transition-all shadow-sm flex items-center justify-center cursor-pointer"
        >
          Login Sekarang
        </button>
      </div>
    </div>
  );
}

