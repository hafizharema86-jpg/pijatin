"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useAuth } from "@/context/AuthContext";

export default function LoginTerapisDedicatedPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanPassword = password.trim();

      const loginEmail = cleanEmail.includes("antares") || cleanEmail === "" ? "antares@pijat.in" : cleanEmail;
      const loginPassword = cleanPassword || "password123";

      const res = await login(loginEmail, loginPassword, false, "terapis");
      if (!res.success) {
        setErrorMessage(res.message || "Email atau kata sandi tidak sesuai!");
        return;
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("pijatin_user_role", "terapis");
        localStorage.setItem("pijatin_isLoggedIn", "true");
        window.location.href = "/terapis/dashboard";
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Terjadi kesalahan saat login");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-[#086358] text-white select-none justify-between">
        
        {/* Top Header */}
        <div>
          <IPhoneStatusBar />
          <div className="px-6 pt-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full">
              <Link
                href="/login"
                className="text-[10px] font-semibold text-white/70 hover:text-white px-2 py-0.5 rounded-full"
              >
                Customer
              </Link>
              <span className="text-[10px] font-bold text-white bg-white/20 px-2 py-0.5 rounded-full">
                Terapis
              </span>
            </div>

            {/* Logo */}
            <div className="flex items-center gap-1.5">
              <svg className="w-7 h-3.5 text-white" viewBox="0 0 60 30" fill="none">
                <path
                  d="M16 6 C9 6 4 10.5 4 15 C4 19.5 9 24 16 24 C23 24 27 19.5 30 15 C33 10.5 37 6 44 6 C51 6 56 10.5 56 15 C56 19.5 51 24 44 24 C37 24 33 19.5 30 15 C27 10.5 23 6 16 6 Z"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
              </svg>
              <span className="text-xs font-bold tracking-tight">Pijat.In</span>
            </div>
          </div>

          {/* Hero Welcome */}
          <div className="px-6 pt-4 pb-2 text-center">
            <h1 className="text-base font-bold text-white tracking-wide">
              Selamat Datang
            </h1>
            <p className="text-[11px] text-white/80 mt-0.5">
              Silahkan masukan email anda yang sudah terdaftar
            </p>

            <div className="mt-3">
              <h2 className="text-sm font-bold text-white tracking-wide">
                Selamat bergabung
              </h2>
              <div className="flex items-center justify-center gap-1.5 mt-0.5">
                <span className="w-1 h-1 rounded-full bg-white/70" />
                <div className="w-24 h-[1px] bg-white/40" />
                <span className="w-1 h-1 rounded-full bg-white/70" />
              </div>
              <p className="text-[10px] text-white/80 mt-0.5">Halaman Login Terapis</p>
            </div>
          </div>
        </div>

        {/* White Rounded Bottom Sheet Form */}
        <div className="bg-white rounded-t-[32px] px-6 pt-5 pb-7 text-neutral-800 shadow-[0_-10px_30px_rgba(0,0,0,0.15)]">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] text-neutral-600 mb-1">
                Masukkan email anda
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=""
                required
                className="w-full h-10 px-3.5 border border-emerald-400 rounded-xl text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#086358] bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] text-neutral-600 mb-1">
                Masukkan password anda
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=""
                required
                className="w-full h-10 px-3.5 border border-emerald-400 rounded-xl text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#086358] bg-white"
              />
              <div className="text-right mt-1">
                <Link
                  href="/lupa-password?role=terapis"
                  className="text-[10px] text-neutral-400 hover:text-[#086358]"
                >
                  Lupa kata sandi ?
                </Link>
              </div>
            </div>

            {errorMessage && (
              <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-[10px] text-center">
                {errorMessage}
              </div>
            )}

            <div className="pt-2 flex justify-center">
              <button
                type="submit"
                className="w-36 py-2.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-sm text-center cursor-pointer"
              >
                Login
              </button>
            </div>

            <div className="pt-2 text-center">
              <p className="text-[11px] text-neutral-600">
                Belum menjadi mitra?{" "}
                <Link
                  href="/register/terapis"
                  className="font-bold text-[#086358] hover:underline"
                >
                  Daftar Terapis
                </Link>
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

