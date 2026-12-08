"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  ChevronLeft, 
  Mail, 
  CheckCircle2, 
  ArrowRight, 
  KeyRound, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  BellRing,
  RefreshCw
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function LupaPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryRole = searchParams.get("role");
  const [role, setRole] = useState<"customer" | "terapis">(
    queryRole === "terapis" ? "terapis" : "customer"
  );
  const { resetAccountPassword } = useAuth();

  // Step alur:
  // 1: Input Email
  // 2: Masukkan Kode OTP dari Gmail
  // 3: Buat Kata Sandi Baru
  // 4: Selesai / Sukses
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // OTP State
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [generatedCode, setGeneratedCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(60);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Password State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Daftar email yang diakui terdaftar di sistem
  const REGISTERED_EMAILS = [
    "hafizhlucky86@gmail.com",
    "mshadow@gmail.com",
    "mshadows@gmail.com",
    "luckyhafizh.mj26@gmail.com",
    "antares@pijat.in",
    "antares@gmail.com",
    "terapis@pijat.in",
    "antares bimakusuma",
    "antares bima kusuma",
  ];

  // Hitung mundur kirim ulang kode
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 2 && resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [step, resendCountdown]);

  // Fungsi generate kode OTP 6 digit
  const sendNewOTP = (recipientEmail: string) => {
    const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(randomCode);
    setOtp(["", "", "", "", "", ""]);
    setOtpError("");
    setResendCountdown(60);
    
    // Tampilkan banner notifikasi simulasi masuk ke Gmail
    setShowNotificationPopup(true);
  };

  // STEP 1: Handle Kirim Kode ke Email
  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");

    const cleanEmail = email.trim().toLowerCase();

    // Validasi akun terdaftar jika role customer atau input berupa email umum
    const isSpecialTerapis = role === "terapis" && (cleanEmail.includes("antares") || cleanEmail.includes("terapis"));
    const isRegistered = REGISTERED_EMAILS.includes(cleanEmail) || isSpecialTerapis;

    if (!isRegistered && !cleanEmail.includes("@")) {
      setEmailError("Format email tidak valid atau akun belum terdaftar.");
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsLoading(false);

    sendNewOTP(cleanEmail);
    setStep(2);
  };

  // STEP 2: Handle Perubahan Input OTP
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (otpError) setOtpError("");

    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handlePasteOtp = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasteData)) {
      const digits = pasteData.split("");
      setOtp(digits);
      otpInputRefs.current[5]?.focus();
    }
  };

  // STEP 2: Verifikasi Kode OTP
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");
    const enteredOtp = otp.join("");

    if (enteredOtp.length < 6) {
      setOtpError("Masukkan 6 digit kode verifikasi dengan lengkap.");
      return;
    }

    if (enteredOtp !== generatedCode) {
      setOtpError("Kode verifikasi salah atau sudah kadaluarsa. Cek notifikasi Anda.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep(3);
    }, 400);
  };

  // STEP 3: Handle Buat Sandi Baru
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError("Kata sandi baru minimal harus 8 karakter.");
      return;
    }

    // Validasi kata sandi harus mengandung kombinasi huruf dan angka
    const hasLetter = /[a-zA-Z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    if (!hasLetter || !hasNumber) {
      setPasswordError("Kata sandi harus terdiri dari kombinasi huruf dan angka.");
      return;
    }

    if (newPassword.toLowerCase() === "password" || newPassword.toLowerCase() === "12345678") {
      setPasswordError("Kata sandi terlalu mudah ditebak. Gunakan kata sandi yang lebih aman.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    resetAccountPassword(email, newPassword);
    
    // Khusus jika user memasukkan alias terapis seperti Antares Bima Kusuma
    if (email.toLowerCase().includes("antares")) {
      resetAccountPassword("antares@pijat.in", newPassword);
    }
    
    setIsLoading(false);

    setStep(4);
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* POPUP SIMULASI NOTIFIKASI GMAIL / SISTEM */}
        {showNotificationPopup && (
          <div className="absolute top-4 left-4 right-4 z-50 bg-[#1e293b] text-white p-3.5 rounded-2xl shadow-xl border border-slate-700/80 animate-in slide-in-from-top-6 duration-300">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 mt-0.5">
                <Mail className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold text-slate-200">
                    {role === "terapis" ? "Gmail • Akun Terapis Pijat.in" : "Gmail • Tim Pijat.in"}
                  </p>
                  <span className="text-[9px] text-slate-400">Baru saja</span>
                </div>
                <p className="text-xs font-bold text-white mt-0.5 truncate">
                  Kode Pemulihan Kata Sandi {role === "terapis" ? "Terapis" : ""}
                </p>
                <div className="mt-1.5 flex items-center justify-between bg-slate-800/80 px-2.5 py-1.5 rounded-lg border border-slate-700">
                  <span className="text-[11px] text-slate-300">Kode OTP:</span>
                  <span className="text-sm font-extrabold tracking-widest text-emerald-400 font-mono">
                    {generatedCode}
                  </span>
                </div>
                <div className="mt-2 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (generatedCode) {
                        setOtp(generatedCode.split(""));
                      }
                      setShowNotificationPopup(false);
                    }}
                    className="text-[10px] text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer underline"
                  >
                    Salin & Tempel Otomatis
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNotificationPopup(false)}
                    className="text-[10px] text-slate-400 hover:text-white"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Top Header */}
        <div className="pt-6 px-6 pb-2 flex items-center justify-between">
          <button
            onClick={() => {
              if (step === 2) setStep(1);
              else if (step === 3) setStep(2);
              else router.push("/login");
            }}
            className="p-1 -ml-1 text-neutral-800 hover:opacity-70 active:scale-90 transition-all inline-flex items-center justify-center cursor-pointer"
            aria-label="Kembali"
          >
            <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
          </button>

          {/* Step indicator */}
          {step < 4 ? (
            <span className="text-[10px] font-semibold text-neutral-400">
              Langkah {step} dari 3
            </span>
          ) : (
            <span />
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-7 pt-2 pb-10 flex flex-col items-center">
          
          {/* Brand Logo Pijat.in */}
          <div className="mb-3 flex items-center gap-1.5">
            <svg
              className="w-10 h-5 text-[#086358]"
              viewBox="0 0 60 30"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 6 C9 6 4 10.5 4 15 C4 19.5 9 24 16 24 C23 24 27 19.5 30 15 C33 10.5 37 6 44 6 C51 6 56 10.5 56 15 C56 19.5 51 24 44 24 C37 24 33 19.5 30 15 C27 10.5 23 6 16 6 Z"
                stroke="currentColor"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {role === "terapis" && (
              <span className="text-xs font-bold text-[#086358] tracking-wide">
                Terapis
              </span>
            )}
          </div>

          {/* Heading */}
          <h1 className="text-base font-bold text-neutral-900 tracking-tight text-center">
            {step === 1 && (role === "terapis" ? "Lupa Kata Sandi Terapis" : "Lupa Kata Sandi")}
            {step === 2 && "Verifikasi Kode Gmail"}
            {step === 3 && "Buat Kata Sandi Baru"}
            {step === 4 && "Kata Sandi Diperbarui!"}
          </h1>

          {/* ========================================================================= */}
          {/* STEP 1: INPUT EMAIL / USERNAME TERAPIS */}
          {/* ========================================================================= */}
          {step === 1 && (
            <div className="w-full mt-3 flex flex-col items-center animate-in fade-in duration-200">
              <p className="text-[11px] text-neutral-600 text-center leading-relaxed max-w-[270px] mb-6">
                {role === "terapis"
                  ? "Masukkan email atau akun Terapis Anda. Kami akan mengirimkan 6 digit kode pemulihan kata sandi."
                  : "Masukkan email akun Anda. Kami akan mengirimkan 6 digit kode verifikasi ke inbox Gmail Anda."}
              </p>

              <form onSubmit={handleRequestCode} className="w-full">
                <div className="mb-4">
                  <label
                    className={`text-[11px] font-semibold block mb-1.5 ${
                      emailError ? "text-red-500" : "text-neutral-700"
                    }`}
                  >
                    {role === "terapis" ? "Email / Akun Terapis" : "Masukan email"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={email}
                    placeholder={role === "terapis" ? "Antares Bima Kusuma / antares@pijat.in" : "nama@gmail.com"}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError("");
                    }}
                    required
                    className={`w-full h-11 px-4 text-xs rounded-2xl border outline-none transition-all text-neutral-800 bg-white ${
                      emailError
                        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 text-red-600"
                        : "border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358]"
                    }`}
                  />
                  {emailError && (
                    <div className="mt-1.5 space-y-1">
                      <p className="text-[10px] text-red-500 font-medium">
                        {emailError}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-center mt-6">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 bg-[#086358] hover:bg-[#064e45] active:scale-[0.98] disabled:opacity-60 text-white font-semibold text-xs rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isLoading ? (
                      <span>Mengirim...</span>
                    ) : (
                      <>
                        <span>Dapatkan Kode</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 2: MASUKKAN KODE OTP */}
          {/* ========================================================================= */}
          {step === 2 && (
            <div className="w-full mt-3 flex flex-col items-center animate-in fade-in duration-200">
              <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-3 text-[#086358]">
                <ShieldCheck className="w-7 h-7" />
              </div>

              <p className="text-[11px] text-neutral-600 text-center leading-relaxed max-w-[270px]">
                Masukkan 6 digit kode yang telah dikirim ke:
              </p>
              <p className="text-xs font-bold text-[#086358] bg-[#086358]/10 py-1 px-3 rounded-lg mt-1 mb-5 break-all max-w-[300px] text-center">
                {email}
              </p>

              {/* Tombol notifikasi kode */}
              <button
                type="button"
                onClick={() => setShowNotificationPopup(true)}
                className="mb-5 inline-flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 hover:bg-emerald-100 transition-colors"
              >
                <BellRing className="w-3.5 h-3.5 text-emerald-600" />
                <span>Lihat kode ({generatedCode})</span>
              </button>

              <form onSubmit={handleVerifyOtp} className="w-full flex flex-col items-center">
                <div className="flex justify-center gap-2 sm:gap-2.5 mb-3" onPaste={handlePasteOtp}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpInputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className={`w-10 h-12 text-center text-lg font-bold rounded-xl border outline-none transition-all ${
                        otpError
                          ? "border-red-500 text-red-600 bg-red-50/20"
                          : digit
                          ? "border-[#086358] text-[#086358] bg-emerald-50/30"
                          : "border-neutral-300 text-neutral-800 focus:border-[#086358] focus:ring-1 focus:ring-[#086358]"
                      }`}
                    />
                  ))}
                </div>

                {otpError && (
                  <p className="text-[11px] text-red-500 font-medium text-center mb-3">
                    {otpError}
                  </p>
                )}

                <div className="mt-2 text-center">
                  <p className="text-[11px] text-neutral-500">
                    Tidak menerima kode?{" "}
                    {resendCountdown > 0 ? (
                      <span className="font-semibold text-neutral-700">
                        Kirim ulang ({resendCountdown}d)
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => sendNewOTP(email)}
                        className="font-bold text-[#086358] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Kirim Ulang Kode
                      </button>
                    )}
                  </p>
                </div>

                <div className="flex justify-center mt-6 w-full">
                  <button
                    type="submit"
                    disabled={isLoading || otp.join("").length < 6}
                    className="w-full h-11 bg-[#086358] hover:bg-[#064e45] active:scale-[0.98] disabled:opacity-50 text-white font-semibold text-xs rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isLoading ? (
                      <span>Memverifikasi...</span>
                    ) : (
                      <>
                        <span>Verifikasi Kode</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 3: BUAT SANDI BARU */}
          {/* ========================================================================= */}
          {step === 3 && (
            <div className="w-full mt-3 flex flex-col items-center animate-in fade-in duration-200">
              <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-3 text-[#086358]">
                <KeyRound className="w-7 h-7" />
              </div>

              <p className="text-[11px] text-neutral-600 text-center leading-relaxed max-w-[270px] mb-5">
                Identitas berhasil diverifikasi. Buat kata sandi baru untuk akun {role === "terapis" ? "Terapis" : "Customer"} Anda.
              </p>

              <form onSubmit={handleResetPassword} className="w-full">
                {/* Kata Sandi Baru */}
                <div className="mb-3.5">
                  <label className="text-xs font-semibold text-neutral-800 block mb-1.5">
                    Kata Sandi Baru <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      placeholder="Minimal 6 karakter"
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (passwordError) setPasswordError("");
                      }}
                      required
                      className="w-full h-11 pl-4 pr-11 text-xs rounded-2xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Konfirmasi Kata Sandi Baru */}
                <div className="mb-3.5">
                  <label className="text-xs font-semibold text-neutral-800 block mb-1.5">
                    Konfirmasi Kata Sandi Baru <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      placeholder="Ketik ulang kata sandi baru"
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (passwordError) setPasswordError("");
                      }}
                      required
                      className="w-full h-11 pl-4 pr-11 text-xs rounded-2xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {passwordError && (
                  <p className="text-[11px] text-red-500 font-medium mb-3">
                    {passwordError}
                  </p>
                )}

                <div className="flex justify-center mt-6 w-full">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 bg-[#086358] hover:bg-[#064e45] active:scale-[0.98] disabled:opacity-60 text-white font-semibold text-xs rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isLoading ? (
                      <span>Menyimpan...</span>
                    ) : (
                      <>
                        <span>Simpan Sandi Baru</span>
                        <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STEP 4: BERHASIL MENGUBAH KATA SANDI */}
          {/* ========================================================================= */}
          {step === 4 && (
            <div className="w-full mt-6 flex flex-col items-center animate-in zoom-in-95 duration-200 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#086358] flex items-center justify-center mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2 mb-6 max-w-[280px]">
                <p className="text-sm font-bold text-neutral-800">
                  Kata Sandi Berhasil Diperbarui!
                </p>
                <p className="text-[11px] text-neutral-500 leading-relaxed">
                  Akun {role === "terapis" ? "Terapis" : "Customer"} Anda sekarang telah diperbarui dengan kata sandi baru. Silakan masuk kembali.
                </p>
              </div>

              <button
                onClick={() => router.push("/login")}
                className="w-full h-11 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white font-semibold text-xs rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Masuk Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
      </main>
    </div>
  );
}

export default function LupaPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white text-xs">Memuat...</div>}>
      <LupaPasswordContent />
    </Suspense>
  );
}
