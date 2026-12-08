"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Calendar, Eye, EyeOff, Check, Upload, FileText, ArrowRight, Building2, CreditCard } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useAuth } from "@/context/AuthContext";

export default function RegisterTerapisPage() {
  const router = useRouter();
  const { registerAccount } = useAuth();

  // Step 1: Register 2 (Data Diri & Berkas)
  // Step 2: Register 3 (Q&A Formulir Ketersediaan)
  // Step 3: Success Modal (Frame 1261153641)
  const [step, setStep] = useState<1 | 2>(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Form Step 1 (Register 2 - Data Diri Terapis)
  const [nik, setNik] = useState("");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState<"Laki-laki" | "Perempuan" | "">("");
  const [tanggalLahir, setTanggalLahir] = useState("");
  const [email, setEmail] = useState("");
  const [noTelepon, setNoTelepon] = useState("");
  const [alamatAreaKerja, setAlamatAreaKerja] = useState("");
  const [kataSandi, setKataSandi] = useState("");
  const [konfirmasiKataSandi, setKonfirmasiKataSandi] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Rekening Bank Terapis (Didata sejak awal pendaftaran untuk pencairan gaji)
  const [bankName, setBankName] = useState("BCA");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankAccountHolder, setBankAccountHolder] = useState("");
  
  // File Upload State
  const [fileKtp, setFileKtp] = useState<File | null>(null);
  const [fileSkck, setFileSkck] = useState<File | null>(null);
  const ktpInputRef = useRef<HTMLInputElement | null>(null);
  const skckInputRef = useRef<HTMLInputElement | null>(null);

  // Form Step 2 (Register 3 - Q&A Formulir Ketersediaan)
  const [q1, setQ1] = useState<"Iya" | "Tidak" | "">("");
  const [q2, setQ2] = useState<"Iya" | "Tidak" | "">("");
  const [q3, setQ3] = useState<">50%" | "<100%" | "">("");
  const [q4, setQ4] = useState<"Tidak bekerja" | "Bekerja" | "">("");
  const [q5, setQ5] = useState<"Iya" | "Tidak" | "">("");
  const [q6, setQ6] = useState<"Iya" | "Tidak" | "">("");
  const [q7, setQ7] = useState<"Iya" | "Tidak" | "">("");

  const [errorMessage, setErrorMessage] = useState("");

  // Handle Submit Step 1
  const handleNextToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!jenisKelamin) {
      setErrorMessage("Silakan pilih jenis kelamin Anda.");
      alert("Silakan pilih jenis kelamin Anda.");
      return;
    }

    if (kataSandi.length < 6) {
      setErrorMessage("Kata sandi minimal harus 6 karakter.");
      alert("Kata sandi minimal harus 6 karakter.");
      return;
    }

    if (kataSandi !== konfirmasiKataSandi) {
      setErrorMessage("Konfirmasi kata sandi tidak cocok.");
      alert("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    if (!bankAccountNumber) {
      setErrorMessage("Nomor rekening bank wajib diisi untuk pencairan saldo gaji.");
      alert("Nomor rekening bank wajib diisi untuk pencairan saldo gaji.");
      return;
    }

    setStep(2);
  };

  // Handle Final Submit Step 2
  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!q1 || !q2 || !q3 || !q4 || !q5 || !q6 || !q7) {
      setErrorMessage("Mohon lengkapi semua pertanyaan formulir ketersediaan.");
      return;
    }

    // Daftarkan akun terapis ke sistem dengan data rekening resmi
    const registered = registerAccount({
      email: email.trim().toLowerCase(),
      password: kataSandi,
      name: namaLengkap,
      role: "terapis",
      phone: noTelepon,
      nik: nik,
      gender: jenisKelamin === "Laki-laki" ? "Laki-Laki" : "Perempuan",
      bankName: bankName,
      bankAccountNumber: bankAccountNumber.trim(),
      bankAccountHolder: bankAccountHolder.trim() || namaLengkap,
    });

    if (!registered) {
      setErrorMessage("Email sudah terdaftar di sistem. Gunakan email lain atau login dengan akun yang ada.");
      return;
    }

    setShowSuccessModal(true);
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* HEADER HIJAU TEAL (Selamat bergabung, Masukan data diri anda)             */}
        {/* ========================================================================= */}
        <div className="relative w-full bg-[#086358] text-white rounded-b-[48px] shadow-sm pb-6 overflow-hidden shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Top Bar with Back Button & Logo Terapis */}
          <div className="px-5 pt-1 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                if (step === 2) {
                  setStep(1);
                  setErrorMessage("");
                } else {
                  router.push("/login");
                }
              }}
              className="text-white p-1 hover:opacity-80 active:scale-90 transition-all inline-flex items-center justify-center -ml-1 cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>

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

          {/* Selamat bergabung Header Title */}
          <div className="text-center px-6 pt-3">
            <h1 className="text-base font-bold text-white tracking-wide">
              Selamat bergabung
            </h1>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
              <div className="w-32 h-[1px] bg-white/40" />
              <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
            </div>
            <p className="text-[11px] text-white/90 mt-1 font-medium">
              Masukan data diri anda
            </p>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* BODY CONTENT FORM                                                        */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {errorMessage && (
            <div className="mb-4 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-[11px] text-center font-medium animate-in fade-in">
              {errorMessage}
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* STEP 1: REGISTER 2 (DATA DIRI TERAPIS)                                  */}
          {/* ----------------------------------------------------------------------- */}
          {step === 1 && (
            <form onSubmit={handleNextToStep2} className="space-y-3.5 pb-6">
              {/* NIK KTP */}
              <div>
                <label className="text-[11px] font-semibold text-neutral-800 block mb-1">
                  NIK KTP <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={nik}
                  onChange={(e) => setNik(e.target.value)}
                  placeholder=""
                  required
                  className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                />
              </div>

              {/* Nama Lengkap */}
              <div>
                <label className="text-[11px] font-semibold text-neutral-800 block mb-1">
                  Nama lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={namaLengkap}
                  onChange={(e) => setNamaLengkap(e.target.value)}
                  required
                  className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                />
              </div>

              {/* Jenis Kelamin */}
              <div>
                <label className="text-[11px] font-semibold text-neutral-800 block mb-1.5">
                  Jenis Kelamin <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-8 pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-800">
                    <input
                      type="radio"
                      name="gender"
                      value="Laki-laki"
                      checked={jenisKelamin === "Laki-laki"}
                      onChange={() => setJenisKelamin("Laki-laki")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] border-[#489F90] focus:ring-0 cursor-pointer"
                    />
                    <span>Laki-laki</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-800">
                    <input
                      type="radio"
                      name="gender"
                      value="Perempuan"
                      checked={jenisKelamin === "Perempuan"}
                      onChange={() => setJenisKelamin("Perempuan")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] border-[#489F90] focus:ring-0 cursor-pointer"
                    />
                    <span>Perempuan</span>
                  </label>
                </div>
              </div>

              {/* Tanggal Lahir */}
              <div>
                <label className="text-[11px] font-semibold text-neutral-800 block mb-1">
                  Tanggal Lahir
                </label>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    value={tanggalLahir}
                    onChange={(e) => setTanggalLahir(e.target.value)}
                    max="2099-12-31"
                    className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white cursor-pointer"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-[11px] font-semibold text-neutral-800 block mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                />
              </div>

              {/* No Telepon */}
              <div>
                <label className="text-[11px] font-semibold text-neutral-800 block mb-1">
                  No Telepon <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={noTelepon}
                  onChange={(e) => setNoTelepon(e.target.value)}
                  required
                  className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                />
              </div>

              {/* Alamat Area Kerja */}
              <div>
                <label className="text-[11px] font-semibold text-neutral-800 block mb-1">
                  Alamat Area kerja
                </label>
                <input
                  type="text"
                  value={alamatAreaKerja}
                  onChange={(e) => setAlamatAreaKerja(e.target.value)}
                  className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                />
              </div>

              {/* Kata Sandi */}
              <div>
                <label className="text-[11px] font-semibold text-neutral-800 block mb-1">
                  Kata Sandi <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={kataSandi}
                    onChange={(e) => setKataSandi(e.target.value)}
                    required
                    className="w-full h-10 pl-3.5 pr-10 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 text-[#489F90] hover:text-[#086358] active:scale-95 transition-all p-1"
                    aria-label={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
                  >
                    {showPassword ? (
                      <Eye className="w-4 h-4 stroke-[1.8]" />
                    ) : (
                      <EyeOff className="w-4 h-4 stroke-[1.8]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Konfirmasi Kata Sandi */}
              <div>
                <label className="text-[11px] font-semibold text-neutral-800 block mb-1">
                  Konfirmasi Kata Sandi <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={konfirmasiKataSandi}
                    onChange={(e) => setKonfirmasiKataSandi(e.target.value)}
                    required
                    className="w-full h-10 pl-3.5 pr-10 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 text-[#489F90] hover:text-[#086358] active:scale-95 transition-all p-1"
                    aria-label={showConfirmPassword ? "Sembunyikan sandi" : "Lihat sandi"}
                  >
                    {showConfirmPassword ? (
                      <Eye className="w-4 h-4 stroke-[1.8]" />
                    ) : (
                      <EyeOff className="w-4 h-4 stroke-[1.8]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Rekening Bank Penerima Gaji */}
              <div className="pt-1 p-3 rounded-2xl bg-teal-50/60 border border-teal-200/80 space-y-2.5">
                <div className="flex items-center gap-1.5 text-[#086358]">
                  <CreditCard className="w-4 h-4 stroke-[2]" />
                  <span className="text-[11px] font-bold">Rekening Bank Pencairan Gaji</span>
                </div>
                <p className="text-[9.5px] text-neutral-500 leading-tight">
                  Digunakan untuk menerima transfer otomatis saat Anda menarik saldo hasil layanan.
                </p>

                {/* Pilih Bank */}
                <div>
                  <label className="text-[10px] font-semibold text-neutral-700 block mb-1">
                    Nama Bank <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-[#489F90] bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#086358]"
                  >
                    <option value="BCA">Bank BCA</option>
                    <option value="Mandiri">Bank Mandiri</option>
                    <option value="BRI">Bank BRI</option>
                    <option value="BNI">Bank BNI</option>
                    <option value="BSI">Bank Syariah Indonesia (BSI)</option>
                    <option value="CIMB Niaga">Bank CIMB Niaga</option>
                    <option value="GoPay / OVO">E-Wallet (GoPay / OVO / Dana)</option>
                  </select>
                </div>

                {/* Nomor Rekening */}
                <div>
                  <label className="text-[10px] font-semibold text-neutral-700 block mb-1">
                    Nomor Rekening / No. HP E-Wallet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={bankAccountNumber}
                    onChange={(e) => setBankAccountNumber(e.target.value)}
                    placeholder="Contoh: 8270192831"
                    required
                    className="w-full h-9 px-3 text-xs rounded-xl border border-[#489F90] bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#086358]"
                  />
                </div>

                {/* Nama Pemilik Rekening */}
                <div>
                  <label className="text-[10px] font-semibold text-neutral-700 block mb-1">
                    Nama Pemilik Rekening (Sesuai KTP)
                  </label>
                  <input
                    type="text"
                    value={bankAccountHolder}
                    onChange={(e) => setBankAccountHolder(e.target.value)}
                    placeholder={namaLengkap || "Sesuai nama di buku tabungan"}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-[#489F90] bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#086358]"
                  />
                </div>
              </div>

              {/* Upload Persyaratan (Upload KTP & Upload SKCK) */}
              <div className="pt-1">
                <label className="text-[11px] font-semibold text-neutral-800 block mb-2">
                  Upload Persyaratan
                </label>

                {/* Hidden File Inputs */}
                <input
                  ref={ktpInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setFileKtp(e.target.files[0]);
                    }
                  }}
                />
                <input
                  ref={skckInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setFileSkck(e.target.files[0]);
                    }
                  }}
                />

                <div className="flex items-center gap-3">
                  {/* Upload KTP Button */}
                  <button
                    type="button"
                    onClick={() => ktpInputRef.current?.click()}
                    className={`flex-1 h-9 px-3 rounded-xl border text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      fileKtp
                        ? "bg-emerald-50 border-emerald-500 text-[#086358]"
                        : "bg-neutral-200/70 hover:bg-neutral-200 border-transparent text-neutral-600"
                    }`}
                  >
                    {fileKtp ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="truncate max-w-[90px]">KTP Terpilih</span>
                      </>
                    ) : (
                      <span>Upload KTP</span>
                    )}
                  </button>

                  {/* Upload SKCK Button */}
                  <button
                    type="button"
                    onClick={() => skckInputRef.current?.click()}
                    className={`flex-1 h-9 px-3 rounded-xl border text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      fileSkck
                        ? "bg-emerald-50 border-emerald-500 text-[#086358]"
                        : "bg-neutral-200/70 hover:bg-neutral-200 border-transparent text-neutral-600"
                    }`}
                  >
                    {fileSkck ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="truncate max-w-[90px]">SKCK Terpilih</span>
                      </>
                    ) : (
                      <span>Upload SKCK</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Error Banner tepat di atas tombol submit agar terlihat di layar kecil */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-[11px] text-center font-medium animate-in fade-in">
                  {errorMessage}
                </div>
              )}

              {/* Tombol Lanjut ke Q&A */}
              <div className="pt-2 flex justify-center">
                <button
                  type="submit"
                  className="w-full h-11 bg-[#086358] hover:bg-[#064e45] active:scale-[0.98] text-white text-xs font-semibold rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Lanjutkan ke Formulir Ketersediaan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* STEP 2: REGISTER 3 (Q&A FORMULIR KETERSEDIAAN)                          */}
          {/* ----------------------------------------------------------------------- */}
          {step === 2 && (
            <form onSubmit={handleFinalSubmit} className="space-y-3 pb-6">
              <p className="text-[11px] font-semibold text-neutral-700 mb-2">
                Q&A Formulir Ketersediaan
              </p>

              {/* 1. Apakah anda menguasai kemampuan memijat? */}
              <div className="p-3 rounded-2xl border border-[#489F90] bg-white space-y-2">
                <p className="text-xs font-medium text-neutral-800 leading-snug">
                  Apakah anda mengusai kemampuan memijat?
                </p>
                <div className="flex items-center gap-6 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q1"
                      value="Iya"
                      checked={q1 === "Iya"}
                      onChange={() => setQ1("Iya")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Iya</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q1"
                      value="Tidak"
                      checked={q1 === "Tidak"}
                      onChange={() => setQ1("Tidak")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Tidak</span>
                  </label>
                </div>
              </div>

              {/* 2. Apakah anda punya pengalaman memijat sebelumnya? */}
              <div className="p-3 rounded-2xl border border-[#489F90] bg-white space-y-2">
                <p className="text-xs font-medium text-neutral-800 leading-snug">
                  Apakah anda punya pengalaman memijat sebelumnya?
                </p>
                <div className="flex items-center gap-6 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q2"
                      value="Iya"
                      checked={q2 === "Iya"}
                      onChange={() => setQ2("Iya")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Iya</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q2"
                      value="Tidak"
                      checked={q2 === "Tidak"}
                      onChange={() => setQ2("Tidak")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Tidak</span>
                  </label>
                </div>
              </div>

              {/* 3. Berapa nilai yang kamu berikan pada diri anda? */}
              <div className="p-3 rounded-2xl border border-[#489F90] bg-white space-y-2">
                <p className="text-xs font-medium text-neutral-800 leading-snug">
                  Berapa nilai yang kamu berikan pada diri anda?
                </p>
                <div className="flex items-center gap-6 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q3"
                      value=">50%"
                      checked={q3 === ">50%"}
                      onChange={() => setQ3(">50%")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>&gt;50%</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q3"
                      value="<100%"
                      checked={q3 === "<100%"}
                      onChange={() => setQ3("<100%")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>&lt;100%</span>
                  </label>
                </div>
              </div>

              {/* 4. Apa status pekerjaan anda saat ini? */}
              <div className="p-3 rounded-2xl border border-[#489F90] bg-white space-y-2">
                <p className="text-xs font-medium text-neutral-800 leading-snug">
                  Apa status pekerjaan anda saat ini?
                </p>
                <div className="flex items-center gap-6 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q4"
                      value="Tidak bekerja"
                      checked={q4 === "Tidak bekerja"}
                      onChange={() => setQ4("Tidak bekerja")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Tidak bekrja</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q4"
                      value="Bekerja"
                      checked={q4 === "Bekerja"}
                      onChange={() => setQ4("Bekerja")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Bekerja</span>
                  </label>
                </div>
              </div>

              {/* 5. Bersediakah anda bergabung dengan layanan kami? */}
              <div className="p-3 rounded-2xl border border-[#489F90] bg-white space-y-2">
                <p className="text-xs font-medium text-neutral-800 leading-snug">
                  Bersediakah anda bergabung dengan layanan kami?
                </p>
                <div className="flex items-center gap-6 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q5"
                      value="Iya"
                      checked={q5 === "Iya"}
                      onChange={() => setQ5("Iya")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Iya</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q5"
                      value="Tidak"
                      checked={q5 === "Tidak"}
                      onChange={() => setQ5("Tidak")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Tidak</span>
                  </label>
                </div>
              </div>

              {/* 6. Bersediakah anda untuk mengikuti interview di kantor kami? */}
              <div className="p-3 rounded-2xl border border-[#489F90] bg-white space-y-2">
                <p className="text-xs font-medium text-neutral-800 leading-snug">
                  Bersediakah anda untuk mengikuti interview di kantor kami?
                </p>
                <div className="flex items-center gap-6 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q6"
                      value="Iya"
                      checked={q6 === "Iya"}
                      onChange={() => setQ6("Iya")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Iya</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q6"
                      value="Tidak"
                      checked={q6 === "Tidak"}
                      onChange={() => setQ6("Tidak")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Tidak</span>
                  </label>
                </div>
              </div>

              {/* 7. Bersediakah anda mengikuti prosedur kami? */}
              <div className="p-3 rounded-2xl border border-[#489F90] bg-white space-y-2">
                <p className="text-xs font-medium text-neutral-800 leading-snug">
                  Bersediakan anda mengikuti prosedur kami?
                </p>
                <div className="flex items-center gap-6 pt-0.5">
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q7"
                      value="Iya"
                      checked={q7 === "Iya"}
                      onChange={() => setQ7("Iya")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Iya</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                    <input
                      type="radio"
                      name="q7"
                      value="Tidak"
                      checked={q7 === "Tidak"}
                      onChange={() => setQ7("Tidak")}
                      className="w-4 h-4 text-[#086358] accent-[#086358] cursor-pointer"
                    />
                    <span>Tidak</span>
                  </label>
                </div>
              </div>

              {/* Tombol Daftar */}
              <div className="pt-4 flex justify-center">
                <button
                  type="submit"
                  className="w-36 h-10 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-bold rounded-2xl transition-all shadow-sm text-center cursor-pointer"
                >
                  Daftar
                </button>
              </div>
            </form>
          )}
        </div>

        {/* ========================================================================= */}
        {/* MODAL SUKSES PENDAFTARAN (Frame 1261153641)                               */}
        {/* ========================================================================= */}
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="relative w-full max-w-[320px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
              {/* Folder/Document Success Icon */}
              <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mb-3">
                <div className="relative w-12 h-12 flex items-center justify-center border-2 border-[#086358] rounded-xl text-[#086358]">
                  <FileText className="w-6 h-6 stroke-[2]" />
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#086358] text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                </div>
              </div>

              {/* Title */}
              <h3 className="text-sm font-bold text-neutral-900 leading-snug px-2">
                Pendaftaran telah berhasil Mohon menunggu konfirmasi email 1x24jam
              </h3>

              {/* Subtitle */}
              <p className="text-[10px] text-neutral-500 leading-relaxed mt-2.5 px-1">
                Akun dapat digunakan setelah melalui tahap wawancara dan dinyatakan diterima, dengan estimasi konfirmasi lanjutan dalam 1-2 hari kerja.
              </p>

              {/* Login Button */}
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="mt-6 w-36 py-2.5 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-sm text-center cursor-pointer"
              >
                Login
              </button>
            </div>
          </div>
        )}

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
      </main>
    </div>
  );
}

