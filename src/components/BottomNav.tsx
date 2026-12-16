import React from "react";
import Link from "next/link";
import { Mail, User } from "lucide-react";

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
            ? "text-[#0B665B]"
            : "text-neutral-600 hover:text-neutral-800"
        }`}
      >
        <div className="w-6 h-6 flex items-center justify-center">
          {activeTab === "beranda" ? (
            <svg className="w-[21px] h-[21px]" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3L4 9.5V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V9.5L12 3Z"
                fill="#0B665B"
              />
              <rect x="8.5" y="13.5" width="7" height="2" rx="1" fill="white" />
            </svg>
          ) : (
            <svg className="w-[21px] h-[21px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3L4 9.5V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V9.5L12 3Z" />
              <line x1="9" y1="14.5" x2="15" y2="14.5" />
            </svg>
          )}
        </div>
        <span className={`text-[9px] ${activeTab === "beranda" ? "font-bold text-[#0B665B]" : "font-medium text-neutral-600"}`}>
          Beranda
        </span>
      </Link>

      {/* Riwayat */}
      <Link
        href="/riwayat"
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeTab === "riwayat"
            ? "text-[#0B665B]"
            : "text-neutral-600 hover:text-neutral-800"
        }`}
      >
        <div className="w-6 h-6 flex items-center justify-center">
          <svg
            className="w-[20px] h-[20px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={activeTab === "riwayat" ? "2.1" : "1.6"}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="5" y="4" width="14" height="17" rx="2.5" />
            <path d="M9 4.5V3.5C9 2.67 9.67 2 10.5 2H13.5C14.33 2 15 2.67 15 3.5V4.5" />
            <path d="M9 10H15" />
            <path d="M9 14H15" />
            <path d="M9 17.5H12.5" />
          </svg>
        </div>
        <span className={`text-[9px] ${activeTab === "riwayat" ? "font-bold text-[#0B665B]" : "font-medium text-neutral-600"}`}>
          Riwayat
        </span>
      </Link>

      {/* Notifikasi */}
      <Link
        href="/notifikasi"
        className={`flex flex-col items-center gap-1 transition-colors relative ${
          activeTab === "notifikasi"
            ? "text-[#0B665B]"
            : "text-neutral-600 hover:text-neutral-800"
        }`}
      >
        <div className="w-6 h-6 flex items-center justify-center relative">
          <Mail className={`w-[20px] h-[20px] ${activeTab === "notifikasi" ? "stroke-[2.1] text-[#0B665B]" : "stroke-[1.6]"}`} />
          {hasUnreadNotification && (
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 border border-white" />
          )}
        </div>
        <span className={`text-[9px] ${activeTab === "notifikasi" ? "font-bold text-[#0B665B]" : "font-medium text-neutral-600"}`}>
          Notifikasi
        </span>
      </Link>

      {/* Akun */}
      <Link
        href={isLoggedIn ? "/akun" : "/login"}
        className={`flex flex-col items-center gap-1 transition-colors ${
          activeTab === "akun"
            ? "text-[#0B665B]"
            : "text-neutral-600 hover:text-neutral-800"
        }`}
      >
        <div className="w-6 h-6 flex items-center justify-center">
          <User className={`w-[20px] h-[20px] ${activeTab === "akun" ? "stroke-[2.2] text-[#0B665B]" : "stroke-[1.7]"}`} />
        </div>
        <span className={`text-[9px] ${activeTab === "akun" ? "font-bold text-[#0B665B]" : "font-medium text-neutral-600"}`}>
          Akun
        </span>
      </Link>
    </nav>
  );
}
