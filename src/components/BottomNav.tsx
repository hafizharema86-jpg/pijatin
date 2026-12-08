import React from "react";
import Link from "next/link";
import { Home as HomeIcon, FileText, Mail, User } from "lucide-react";

interface BottomNavProps {
  activeTab: "beranda" | "riwayat" | "notifikasi" | "akun";
  hasUnreadNotification?: boolean;
}

import { useAuth } from "@/context/AuthContext";

export default function BottomNav({ activeTab, hasUnreadNotification = false }: BottomNavProps) {
  const { isLoggedIn } = useAuth();
  return (
    <nav className="absolute bottom-0 inset-x-0 bg-white border-t border-neutral-100 px-6 py-2.5 flex items-center justify-between z-20">
      {/* Beranda */}
      <Link
        href="/"
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeTab === "beranda"
            ? "text-[#0B5C52]"
            : "text-neutral-400 hover:text-neutral-600"
        }`}
      >
        <div className="w-6 h-6 flex items-center justify-center">
          <HomeIcon className={`w-5 h-5 ${activeTab === "beranda" ? "stroke-[2.4] text-[#0B5C52]" : "stroke-[1.8]"}`} />
        </div>
        <span className="text-[9px] font-semibold">Beranda</span>
      </Link>

      {/* Riwayat */}
      <Link
        href="/riwayat"
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeTab === "riwayat"
            ? "text-[#0B5C52]"
            : "text-neutral-400 hover:text-neutral-600"
        }`}
      >
        <div className="w-6 h-6 flex items-center justify-center">
          <FileText className={`w-5 h-5 ${activeTab === "riwayat" ? "stroke-[2.4] text-[#0B5C52]" : "stroke-[1.8]"}`} />
        </div>
        <span className="text-[9px] font-semibold">Riwayat</span>
      </Link>

      {/* Notifikasi */}
      <Link
        href="/notifikasi"
        className={`flex flex-col items-center gap-1 transition-colors relative ${
          activeTab === "notifikasi"
            ? "text-[#0B5C52]"
            : "text-neutral-400 hover:text-neutral-600"
        }`}
      >
        <div className="w-6 h-6 flex items-center justify-center relative">
          <Mail className={`w-5 h-5 ${activeTab === "notifikasi" ? "stroke-[2.4] text-[#0B5C52]" : "stroke-[1.8]"}`} />
          {hasUnreadNotification && (
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 border border-white" />
          )}
        </div>
        <span className="text-[9px] font-semibold">Notifikasi</span>
      </Link>

      {/* Akun */}
      <Link
        href={isLoggedIn ? "/akun" : "/login"}
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeTab === "akun"
            ? "text-[#0B5C52]"
            : "text-neutral-400 hover:text-neutral-600"
        }`}
      >
        <div className="w-6 h-6 flex items-center justify-center">
          <User className={`w-5 h-5 ${activeTab === "akun" ? "stroke-[2.4] text-[#0B5C52]" : "stroke-[1.8]"}`} />
        </div>
        <span className="text-[9px] font-semibold">Akun</span>
      </Link>
    </nav>
  );
}
