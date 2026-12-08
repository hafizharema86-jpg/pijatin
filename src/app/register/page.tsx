"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Calendar, Eye, EyeOff, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { registerAccount, accounts } = useAuth();

  // Form State
  const [formData, setFormData] = useState({
    nik: "",
    namaLengkap: "",
    jenisKelamin: "", // 'Laki-laki' | 'Perempuan'
    tanggalLahir: "",
    email: "",
    noTelepon: "",
    kataSandi: "",
    konfirmasiKataSandi: "",
  });

  // Password Visibility Toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Errors State
  const [errors, setErrors] = useState<{
    email?: string;
    noTelepon?: string;
    kataSandi?: string;
    konfirmasiKataSandi?: string;
  }>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error on type
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: typeof errors = {};

    // Validasi email jika sudah terdaftar di sistem
    if (accounts.some((a) => a.email.toLowerCase() === formData.email.toLowerCase())) {
      newErrors.email = "Alamat email sudah digunakan";
    }

    // Validasi nomor telepon jika sudah terdaftar di sistem
    if (accounts.some((a) => a.phone === formData.noTelepon)) {
      newErrors.noTelepon = "Nomor telepon sudah digunakan";
    }

    // Validasi kata sandi harus kombinasi angka dan huruf
    const hasLetter = /[a-zA-Z]/.test(formData.kataSandi);
    const hasNumber = /[0-9]/.test(formData.kataSandi);
    if (!hasLetter || !hasNumber) {
      newErrors.kataSandi = "Kata sandi harus terdiri angka dan huruf";
    }

    // Validasi konfirmasi kata sandi
    if (formData.kataSandi !== formData.konfirmasiKataSandi) {
      newErrors.konfirmasiKataSandi = "Kata sandi tidak sesuai";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Daftarkan akun ke database sistem auth
    const success = registerAccount({
      email: formData.email.trim().toLowerCase(),
      password: formData.kataSandi.trim(),
      name: formData.namaLengkap.trim(),
      phone: formData.noTelepon.trim(),
      nik: formData.nik.trim(),
      gender: formData.jenisKelamin,
      role: "customer",
    });

    if (!success) {
      setErrors({ email: "Gagal mendaftar. Email ini sudah digunakan." });
      return;
    }

    // Tampilkan modal sukses kustom yang elegan (bukan alert bawaan browser/localhost)
    setShowSuccessModal(true);
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-0 selection:bg-[#0E6056] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[430px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[40px] overflow-hidden sm:shadow-2xl flex flex-col bg-white text-neutral-800 select-none">
        
        {/* Top Header */}
        <div className="pt-6 px-6 pb-2 flex items-center relative">
          <Link
            href="/login"
            className="p-1 -ml-1 text-neutral-800 hover:opacity-70 active:scale-90 transition-all inline-flex items-center justify-center"
            aria-label="Kembali"
          >
            <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
          </Link>
        </div>

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto px-7 pt-1 pb-10">
          {/* Logo & Heading */}
          <div className="flex flex-col items-center mb-6">
            {/* Logo Infinity Green */}
            <div className="mb-2">
              <svg
                className="w-12 h-7 text-[#086358]"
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
            </div>

            <h1 className="text-base font-bold text-neutral-900 tracking-tight">
              Selamat bergabung
            </h1>
            <p className="text-[11px] text-neutral-700 mt-0.5">
              Masukan data diri anda
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* 1. NIK KTP */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-neutral-700 block">
                NIK KTP <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="nik"
                value={formData.nik}
                onChange={handleChange}
                placeholder=""
                required
                className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 placeholder:text-neutral-400 bg-white"
              />
            </div>

            {/* 2. Nama Lengkap */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-neutral-700 block">
                Nama lengkap <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="namaLengkap"
                value={formData.namaLengkap}
                onChange={handleChange}
                placeholder=""
                required
                className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 placeholder:text-neutral-400 bg-white"
              />
            </div>

            {/* 3. Jenis Kelamin */}
            <div className="space-y-1.5 pt-0.5">
              <label className="text-[11px] font-semibold text-neutral-700 block">
                Jenis Kelamin <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-7 pt-0.5">
                {/* Radio Laki-laki */}
                <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-800">
                  <input
                    type="radio"
                    name="jenisKelamin"
                    value="Laki-laki"
                    checked={formData.jenisKelamin === "Laki-laki"}
                    onChange={(e) =>
                      setFormData({ ...formData, jenisKelamin: e.target.value })
                    }
                    required
                    className="w-4 h-4 text-[#086358] accent-[#086358] border-neutral-400 focus:ring-0 cursor-pointer"
                  />
                  <span>Laki-laki</span>
                </label>

                {/* Radio Perempuan */}
                <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-800">
                  <input
                    type="radio"
                    name="jenisKelamin"
                    value="Perempuan"
                    checked={formData.jenisKelamin === "Perempuan"}
                    onChange={(e) =>
                      setFormData({ ...formData, jenisKelamin: e.target.value })
                    }
                    className="w-4 h-4 text-[#086358] accent-[#086358] border-neutral-400 focus:ring-0 cursor-pointer"
                  />
                  <span>Perempuan</span>
                </label>
              </div>
            </div>

            {/* 4. Tanggal Lahir */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-neutral-700 block">
                Tanggal Lahir
              </label>
              <div className="relative flex items-center">
                <input
                  type="date"
                  name="tanggalLahir"
                  value={formData.tanggalLahir}
                  onChange={handleChange}
                  max="2099-12-31"
                  className="w-full h-10 px-3.5 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none transition-all text-neutral-800 bg-white cursor-pointer"
                />
              </div>
            </div>

            {/* 5. Email */}
            <div className="space-y-1">
              <label
                className={`text-[11px] font-semibold block ${
                  errors.email ? "text-red-500" : "text-neutral-700"
                }`}
              >
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder=""
                required
                className={`w-full h-10 px-3.5 text-xs rounded-xl border outline-none transition-all text-neutral-800 placeholder:text-neutral-400 bg-white ${
                  errors.email
                    ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 text-red-600"
                    : "border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358]"
                }`}
              />
              {errors.email && (
                <p className="text-[10px] text-red-500 font-medium pt-0.5">
                  {errors.email}
                </p>
              )}
            </div>

            {/* 6. No Telepon */}
            <div className="space-y-1">
              <label
                className={`text-[11px] font-semibold block ${
                  errors.noTelepon ? "text-red-500" : "text-neutral-700"
                }`}
              >
                No Telepon <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="noTelepon"
                value={formData.noTelepon}
                onChange={handleChange}
                placeholder=""
                required
                className={`w-full h-10 px-3.5 text-xs rounded-xl border outline-none transition-all text-neutral-800 placeholder:text-neutral-400 bg-white ${
                  errors.noTelepon
                    ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 text-red-600"
                    : "border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358]"
                }`}
              />
              {errors.noTelepon && (
                <p className="text-[10px] text-red-500 font-medium pt-0.5">
                  {errors.noTelepon}
                </p>
              )}
            </div>

            {/* 7. Kata Sandi */}
            <div className="space-y-1">
              <label
                className={`text-[11px] font-semibold block ${
                  errors.kataSandi ? "text-red-500" : "text-neutral-700"
                }`}
              >
                Kata Sandi <span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  name="kataSandi"
                  value={formData.kataSandi}
                  onChange={handleChange}
                  placeholder="**********"
                  required
                  className={`w-full h-10 pl-3.5 pr-10 text-xs rounded-xl border outline-none transition-all text-neutral-800 placeholder:text-neutral-400 bg-white ${
                    errors.kataSandi
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 text-red-600"
                      : "border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-3.5 p-0.5 transition-colors ${
                    errors.kataSandi
                      ? "text-red-500"
                      : "text-[#489F90] hover:text-[#086358]"
                  }`}
                  aria-label={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
                >
                  {showPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.kataSandi && (
                <p className="text-[10px] text-red-500 font-medium pt-0.5">
                  {errors.kataSandi}
                </p>
              )}
            </div>

            {/* 8. Konfirmasi Kata Sandi */}
            <div className="space-y-1">
              <label
                className={`text-[11px] font-semibold block ${
                  errors.konfirmasiKataSandi ? "text-red-500" : "text-neutral-700"
                }`}
              >
                Konfirmasi Kata Sandi <span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="konfirmasiKataSandi"
                  value={formData.konfirmasiKataSandi}
                  onChange={handleChange}
                  placeholder="**********"
                  required
                  className={`w-full h-10 pl-3.5 pr-10 text-xs rounded-xl border outline-none transition-all text-neutral-800 placeholder:text-neutral-400 bg-white ${
                    errors.konfirmasiKataSandi
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 text-red-600"
                      : "border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className={`absolute right-3.5 p-0.5 transition-colors ${
                    errors.konfirmasiKataSandi
                      ? "text-red-500"
                      : "text-[#489F90] hover:text-[#086358]"
                  }`}
                  aria-label={
                    showConfirmPassword
                      ? "Sembunyikan konfirmasi sandi"
                      : "Lihat konfirmasi sandi"
                  }
                >
                  {showConfirmPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.konfirmasiKataSandi && (
                <p className="text-[10px] text-red-500 font-medium pt-0.5">
                  {errors.konfirmasiKataSandi}
                </p>
              )}
            </div>

            {/* Tombol Daftar */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full h-10 bg-[#086358] hover:bg-[#064e45] active:scale-[0.99] text-white font-medium text-xs rounded-xl transition-all shadow-sm flex items-center justify-center cursor-pointer"
              >
                Daftar
              </button>
            </div>
          </form>

          {/* Footer - Anda sudah punya akun? MASUK & Link Daftar Terapis */}
          <div className="mt-5 text-center space-y-2.5">
            <div>
              <p className="text-[11px] text-neutral-700">
                Anda sudah punya akun ?
              </p>
              <Link
                href="/login"
                className="text-[11px] font-bold text-[#086358] hover:underline uppercase mt-0.5 inline-block"
              >
                MASUK
              </Link>
            </div>

            <div className="pt-2 border-t border-neutral-100">
              <p className="text-[11px] text-neutral-500">
                Ingin bergabung menjadi mitra terapis?
              </p>
              <Link
                href="/register/terapis"
                className="text-[11px] font-bold text-[#086358] hover:underline mt-0.5 inline-block"
              >
                Daftar Sebagai Terapis →
              </Link>
            </div>
          </div>
        </div>

        {/* MODAL SUKSES REGISTRASI (Modern Mobile UI) */}
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[300px] bg-white rounded-3xl p-6 text-center space-y-3.5 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <Check className="w-7 h-7 stroke-[3]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900">
                  Pendaftaran Berhasil!
                </h3>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                  Akun Anda telah terdaftar. Silakan login untuk mulai memesan layanan pijat.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => router.push("/login")}
                  className="w-full h-10 rounded-xl bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
                >
                  Masuk Sekarang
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
