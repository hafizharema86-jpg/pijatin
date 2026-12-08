"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Eye, EyeOff, User, X } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";

import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [role, setRole] = useState<"customer" | "terapis">("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showGoogleAccountPicker, setShowGoogleAccountPicker] = useState(false);

  // Field khusus form terapis
  const [terapisEmail, setTerapisEmail] = useState("");
  const [terapisPassword, setTerapisPassword] = useState("");

  // Akun Google yang tersedia untuk dipilih
  const googleAccounts = [
    {
      name: "Matt Shadows",
      email: "mshadows@gmail.com",
      avatarLetter: "M",
      avatarBg: "bg-red-500",
    },
    {
      name: "Lucky Hafizh",
      email: "hafizhlucky86@gmail.com",
      avatarLetter: "L",
      avatarBg: "bg-orange-500",
    },
  ];

  // Handle Form Submit Biasa (Email & Sandi)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      // Tombol / shortcut cepat untuk testing di HP
      // Ambil kredensial sesuai role yang sedang aktif
      const rawEmail = (role === "terapis" ? terapisEmail : email).trim().toLowerCase();
      const inputPassword = (role === "terapis" ? terapisPassword : password).trim();

      // Jika role terapis
      if (role === "terapis") {
        if (rawEmail === "mshadows@gmail.com") {
          setErrorMessage("Akun ini terdaftar sebagai Customer! Silakan pilih 'Customer' untuk login.");
          return;
        }

        // Langsung terima kredensial terapis bawaan jika password default
        if (rawEmail === "antares@pijat.in" && inputPassword === "password123") {
          await login("antares@pijat.in", "password123", false);
          if (typeof window !== "undefined") {
            localStorage.setItem("pijatin_user_role", "terapis");
            localStorage.setItem("pijatin_isLoggedIn", "true");
            window.location.replace("/terapis/dashboard");
            return;
          }
        }
      }

      // Jika role customer
      if (role === "customer") {
        if (rawEmail.includes("antares") || rawEmail.includes("terapis")) {
          setErrorMessage("Akun ini terdaftar sebagai Terapis! Silakan pilih 'Masuk Terapis' untuk login.");
          return;
        }

        if (rawEmail === "mshadows@gmail.com" && inputPassword === "password123") {
          await login("mshadows@gmail.com", "password123", false);
          if (typeof window !== "undefined") {
            localStorage.setItem("pijatin_user_role", "customer");
            localStorage.setItem("pijatin_isLoggedIn", "true");
            window.location.replace("/");
            return;
          }
        }
      }

      // Login umum dengan validasi role
      const result = await login(rawEmail, inputPassword, false, role);
      if (!result.success) {
        setErrorMessage(result.message || "Email atau kata sandi tidak sesuai!");
        return;
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("pijatin_user_role", role);
        localStorage.setItem("pijatin_isLoggedIn", "true");
        window.location.replace(role === "terapis" ? "/terapis/dashboard" : "/");
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "Terjadi kesalahan saat login");
    }
  };

  // 1. Klik tombol "Lanjutkan dengan Google" -> Buka Popup Pilih Akun Google
  const handleOpenGooglePicker = () => {
    setShowGoogleAccountPicker(true);
  };

  // 2. Klik salah satu Akun Google -> Akun terpilih, baru kemudian muncul verifikasi berhasil
  const handleSelectGoogleAccount = (selectedAccount: { name: string; email: string }) => {
    setShowGoogleAccountPicker(false);
    setEmail(selectedAccount.email);
    login(selectedAccount.email, undefined, true);
    // Setelah akun dimasukkan/dipilih, tampilkan popup verifikasi berhasil
    setTimeout(() => {
      setShowSuccessModal(true);
    }, 300);
  };

  // Navigasi ke halaman beranda / dashboard setelah klik pop up verifikasi berhasil
  const handlePesanSekarang = () => {
    setShowSuccessModal(false);
    if (role === "terapis") {
      router.push("/terapis/dashboard");
    } else {
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Frame Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* TAMPILAN KHUSUS TERAPIS (Sesuai Mockup Gambar Figma)                      */}
        {/* ========================================================================= */}
        {role === "terapis" ? (
          <div className="flex-1 flex flex-col justify-between bg-[#086358] text-white">
            {/* Top iOS Status Bar & Logo */}
            <div>
              <IPhoneStatusBar theme="light" time="9:41" />
              <div className="px-6 pt-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-full">
                  <button
                    type="button"
                    onClick={() => {
                      setRole("customer");
                      setErrorMessage("");
                    }}
                    className="text-[10px] font-semibold text-white/70 hover:text-white px-2 py-0.5 rounded-full"
                  >
                    Customer
                  </button>
                  <span className="text-[10px] font-bold text-white bg-white/20 px-2 py-0.5 rounded-full">
                    Terapis
                  </span>
                </div>

                {/* Logo Terapis */}
                <div className="flex items-center gap-1.5">
                  <svg
                    className="w-7 h-3.5 text-white"
                    viewBox="0 0 60 30"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M16 6 C9 6 4 10.5 4 15 C4 19.5 9 24 16 24 C23 24 27 19.5 30 15 C33 10.5 37 6 44 6 C51 6 56 10.5 56 15 C56 19.5 51 24 44 24 C37 24 33 19.5 30 15 C27 10.5 23 6 16 6 Z"
                      stroke="white"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="text-white text-xs font-semibold tracking-wide">
                    Terapis
                  </span>
                </div>
              </div>

              {/* Graphic Icon Bulat Putih dengan Kursor Hijau */}
              <div className="mt-4 flex flex-col items-center justify-center">
                <div className="relative w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-md">
                  {/* User silhouette head & shoulder */}
                  <div className="flex flex-col items-center">
                    <div className="w-5 h-5 rounded-full bg-[#086358] mb-1" />
                    <div className="w-10 h-5 rounded-t-full bg-[#086358]" />
                  </div>
                  {/* Pointer cursor arrow */}
                  <div className="absolute -bottom-1 -right-1.5 rotate-[-25deg]">
                    <svg className="w-9 h-9 text-white drop-shadow-md" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M4 3 L20 10 L12 13 L9 21 Z" />
                    </svg>
                  </div>
                </div>

                {/* Teks "Selamat bergabung" dengan garis ornamen */}
                <div className="mt-4 text-center px-6">
                  <h2 className="text-sm font-bold text-white tracking-wide">
                    Selamat bergabung
                  </h2>
                  <div className="flex items-center justify-center gap-1.5 mt-0.5">
                    <span className="w-1 h-1 rounded-full bg-white/70" />
                    <div className="w-24 h-[1px] bg-white/40" />
                    <span className="w-1 h-1 rounded-full bg-white/70" />
                  </div>
                  <p className="text-[10px] text-white/80 mt-0.5">Halaman Login</p>
                </div>
              </div>
            </div>

            {/* White Rounded Bottom Sheet Form */}
            <div className="bg-white rounded-t-[32px] px-6 pt-5 pb-7 text-neutral-800 shadow-[0_-10px_30px_rgba(0,0,0,0.15)]">
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {/* Input Email */}
                <div>
                  <label className="block text-[11px] text-neutral-600 mb-1">
                    Masukkan email anda
                  </label>
                  <input
                    type="text"
                    value={terapisEmail}
                    onChange={(e) => setTerapisEmail(e.target.value)}
                    placeholder=""
                    required
                    className="w-full h-10 px-3.5 border border-emerald-400 rounded-xl text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#086358] bg-white"
                  />
                </div>

                {/* Input Password */}
                <div>
                  <label className="block text-[11px] text-neutral-600 mb-1">
                    Masukkan password anda
                  </label>
                  <input
                    type="password"
                    value={terapisPassword}
                    onChange={(e) => setTerapisPassword(e.target.value)}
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

                {/* Error Alert */}
                {errorMessage && (
                  <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-[10px] text-center">
                    {errorMessage}
                  </div>
                )}

                {/* Tombol Login Terapis */}
                <div className="pt-2 flex justify-center">
                  <button
                    type="submit"
                    className="w-36 py-2.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-sm text-center cursor-pointer"
                  >
                    Login
                  </button>
                </div>

                {/* Link Daftar Terapis Baru */}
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
          </div>
        ) : (
          /* ========================================================================= */
          /* TAMPILAN CUSTOMER (Sesuai Mockup iPhone 14 Pro Max - 406)                 */
          /* ========================================================================= */
          <div className="flex-1 flex flex-col justify-between bg-white">
            <div>
              {/* Header Dark Teal Melengkung Setengah Lingkaran */}
              <div className="relative w-full bg-[#086358] text-white rounded-b-[38px] shadow-sm pb-5 overflow-hidden">
                <IPhoneStatusBar theme="light" time="9:41" />

                {/* Navigation Bar (Back button, subtle switcher) */}
                <div className="px-5 pt-2 flex items-center justify-between">
                  <Link
                    href="/"
                    className="text-white p-1 hover:opacity-80 active:scale-90 transition-all inline-flex items-center justify-center -ml-1"
                    aria-label="Kembali"
                  >
                    <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
                  </Link>

                  {/* Switcher Role ke Halaman Khusus Terapis */}
                  <Link
                    href="/login/terapis"
                    className="text-[11px] font-bold text-white bg-white/20 hover:bg-white/30 active:scale-95 px-3 py-1.5 rounded-full border border-white/40 transition-all cursor-pointer shadow-xs flex items-center gap-1 z-30"
                  >
                    <span>Masuk Terapis</span>
                    <span className="text-xs">→</span>
                  </Link>
                </div>

                {/* Logo Infinity & Judul Login */}
                <div className="flex flex-col items-center justify-center pt-2 pb-2">
                  <svg
                    className="w-8 h-4.5 text-white mb-1.5"
                    viewBox="0 0 60 30"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M16 6 C9 6 4 10.5 4 15 C4 19.5 9 24 16 24 C23 24 27 19.5 30 15 C33 10.5 37 6 44 6 C51 6 56 10.5 56 15 C56 19.5 51 24 44 24 C37 24 33 19.5 30 15 C27 10.5 23 6 16 6 Z"
                      stroke="white"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <h1 className="text-xl font-bold text-white tracking-tight">
                    Login
                  </h1>
                </div>
              </div>

              {/* Form Fields Sesuai Mockup 406 */}
              <div className="px-6 pt-5">
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Email Field */}
                  <div>
                    <label className="text-xs font-semibold text-neutral-800 block mb-1.5">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full h-11 px-4 text-xs rounded-2xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                    />
                  </div>

                  {/* Kata Sandi Field */}
                  <div>
                    <label className="text-xs font-semibold text-neutral-800 block mb-1.5">
                      Kata Sandi <span className="text-red-500">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full h-11 pl-4 pr-11 text-xs rounded-2xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 text-[#489F90] hover:text-[#086358] active:scale-95 transition-all p-1"
                        aria-label={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
                      >
                        {showPassword ? (
                          <Eye className="w-5 h-5 stroke-[1.8]" />
                        ) : (
                          <EyeOff className="w-5 h-5 stroke-[1.8]" />
                        )}
                      </button>
                    </div>

                    <div className="text-right mt-2">
                      <Link
                        href="/lupa-password"
                        className="text-xs font-medium text-[#489F90] hover:text-[#086358] transition-colors"
                      >
                        Lupa kata sandi ?
                      </Link>
                    </div>
                  </div>

                  {/* Error Message */}
                  {errorMessage && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-[11px] leading-tight flex items-start gap-1.5 animate-in fade-in">
                      <span className="font-bold">✕</span>
                      <span>{errorMessage}</span>
                    </div>
                  )}

                {/* Tombol Masuk Customer */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#086358] hover:bg-[#064e45] active:scale-[0.98] text-white text-sm font-semibold rounded-2xl transition-all shadow-sm text-center cursor-pointer"
                  >
                    Masuk
                  </button>
                </div>
                </form>
              </div>
            </div>

            {/* Bottom Section: Register Link */}
            <div className="px-6 pb-8 pt-3 space-y-4">
              <div className="w-full border-t border-neutral-200" />

              <p className="text-center text-xs text-neutral-700">
                Belum Punya akun?{" "}
                <Link
                  href="/register"
                  className="font-bold text-[#086358] hover:underline"
                >
                  Daftar
                </Link>
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL PILIH AKUN GOOGLE (Google Account Picker Dialog) */}
        {/* ========================================================================= */}
        {showGoogleAccountPicker && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-5 animate-in fade-in duration-200">
            <div className="relative w-full max-w-[340px] bg-white rounded-2xl p-5 shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
              {/* Header Modal Google */}
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span className="text-xs font-semibold text-neutral-800">
                    Pilih akun Google
                  </span>
                </div>
                <button
                  onClick={() => setShowGoogleAccountPicker(false)}
                  className="p-1 text-neutral-400 hover:text-neutral-700 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-neutral-500 py-2.5">
                untuk melanjutkan ke <span className="font-semibold text-neutral-700">Pijat.in</span>
              </p>

              {/* Daftar Akun */}
              <div className="space-y-1 my-1">
                {googleAccounts.map((account) => (
                  <button
                    key={account.email}
                    onClick={() => handleSelectGoogleAccount(account)}
                    className="w-full p-2.5 rounded-xl hover:bg-neutral-50 active:bg-neutral-100 flex items-center gap-3 transition-colors text-left cursor-pointer border border-transparent hover:border-neutral-200"
                  >
                    <div
                      className={`w-8 h-8 rounded-full ${account.avatarBg} text-white font-bold text-xs flex items-center justify-center shrink-0`}
                    >
                      {account.avatarLetter}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-800 truncate">
                        {account.name}
                      </p>
                      <p className="text-[10px] text-neutral-500 truncate">
                        {account.email}
                      </p>
                    </div>
                  </button>
                ))}

                {/* Gunakan akun lain */}
                <button
                  onClick={() => handleSelectGoogleAccount({ name: "Pengguna Baru", email: "user@gmail.com" })}
                  className="w-full p-2.5 rounded-xl hover:bg-neutral-50 active:bg-neutral-100 flex items-center gap-3 transition-colors text-left cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-neutral-100 border border-neutral-300 text-neutral-600 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-medium text-neutral-700">
                    Gunakan akun lain
                  </p>
                </button>
              </div>

              <div className="pt-3 border-t border-neutral-100 mt-2 text-center">
                <p className="text-[9px] text-neutral-400">
                  Untuk melanjutkan, Google akan membagikan nama dan alamat email Anda dengan Pijat.in.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* POP UP VERIF BERHASIL (Sesuai Desain Figma) */}
        {/* ========================================================================= */}
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-5 animate-in fade-in duration-200">
            <div className="relative w-full max-w-[310px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
              
              {/* Green Shield Checkmark Icon */}
              <div className="mb-4">
                <svg
                  className="w-16 h-16 text-[#34A853]"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M32 6 L52 14 V29 C52 43 43.5 53.5 32 58 C20.5 53.5 12 43 12 29 V14 L32 6 Z"
                    stroke="#34A853"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M23 31 L29 37 L41 24"
                    stroke="#34A853"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Success Message Text */}
              <p className="text-[11px] text-neutral-800 font-medium leading-relaxed px-1 mb-5">
                {role === "customer"
                  ? "Selamat! Akun Anda telah berhasil diverifikasi. Mulai pesan pijatan favorit Anda sekarang dan rasakan pengalaman relaksasi yang tak terlupakan!"
                  : "Selamat! Akun mitra terapis Anda telah terverifikasi. Selamat bekerja dan melayani client terbaik Anda!"}
              </p>

              {/* Action Button */}
              <button
                onClick={handlePesanSekarang}
                className="w-full max-w-[150px] h-8 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-[11px] font-semibold rounded-lg transition-all shadow-sm flex items-center justify-center cursor-pointer"
              >
                {role === "customer" ? "Pesan Sekarang" : "Mulai Bekerja"}
              </button>
            </div>
          </div>
        )}

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full" />
      </main>
    </div>
  );
}
