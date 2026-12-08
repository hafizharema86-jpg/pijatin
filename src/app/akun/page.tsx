"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  CreditCard, 
  MapPin, 
  Lock, 
  Mail, 
  HelpCircle, 
  BookOpen, 
  LogOut, 
  ChevronDown, 
  ChevronUp, 
  Check, 
  AlertTriangle,
  Camera,
  Trash2,
  Image as ImageIcon
} from "lucide-react";
import BottomNav from "@/components/BottomNav";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";

import { useAuth } from "@/context/AuthContext";

type ActiveView = "main" | "profile-detail";

export default function AkunPage() {
  const router = useRouter();
  const { user, accounts, resetAccountPassword, updateUser, logout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active view: "main" (daftar menu akun) atau "profile-detail" (Data Diri)
  const [activeView, setActiveView] = useState<ActiveView>("main");

  // State untuk form Data Diri tersinkronisasi dari AuthContext
  const [formData, setFormData] = useState({
    nik: user.nik || "3107198131071981",
    namaLengkap: user.name || "Matt Shadows",
    jenisKelamin: user.gender || "Laki-Laki",
    email: user.email || "mshadows@gmail.com",
    noTelepon: user.phone || "081234567890",
  });

  // Modal / Dialog States
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showConfirmUpdateModal, setShowConfirmUpdateModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showPhotoOptionsModal, setShowPhotoOptionsModal] = useState(false);

  // Modal khusus Ganti Sandi & Ganti Email
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showChangeEmailModal, setShowChangeEmailModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [newEmail, setNewEmail] = useState("");

  // Handle Foto Profil
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran foto maksimal 5MB!");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        updateUser({ avatarUrl: base64String });
        setShowPhotoOptionsModal(false);
        setSuccessMessage("Foto profil berhasil diperbarui!");
        setShowSuccessModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    updateUser({ avatarUrl: "" });
    setShowPhotoOptionsModal(false);
    setSuccessMessage("Foto profil telah dihapus!");
    setShowSuccessModal(true);
  };

  // Handle Logout
  const handleConfirmLogout = () => {
    logout();
    setShowLogoutModal(false);
    router.push("/login");
  };

  // Handle Update Data Diri
  const handleSaveProfile = () => {
    updateUser({
      name: formData.namaLengkap,
      nik: formData.nik,
      gender: formData.jenisKelamin,
      email: formData.email,
      phone: formData.noTelepon,
    });
    setShowConfirmUpdateModal(false);
    setSuccessMessage("Data diri Anda berhasil diperbarui!");
    setShowSuccessModal(true);
  };

  // Handle Ganti Sandi Submit
  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    const currentAcc = accounts.find(
      (a) => a.email.toLowerCase() === (user?.email || "").toLowerCase()
    );
    if (currentAcc && currentAcc.password !== oldPassword.trim()) {
      setPasswordError("Kata sandi lama tidak sesuai.");
      return;
    }
    if (newPassword.trim().length < 6) {
      setPasswordError("Kata sandi baru minimal 6 karakter.");
      return;
    }
    if (newPassword.trim() !== confirmNewPassword.trim()) {
      setPasswordError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    if (user?.email) {
      resetAccountPassword(user.email, newPassword.trim());
    }

    setShowChangePasswordModal(false);
    setSuccessMessage("Anda telah mengubah kata sandi!");
    setShowSuccessModal(true);
    setOldPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
  };

  // Handle Ganti Email Submit
  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setShowChangeEmailModal(false);
    if (newEmail) {
      setFormData((prev) => ({ ...prev, email: newEmail }));
      updateUser({ email: newEmail });
    }
    setSuccessMessage("Anda telah mengubah email!");
    setShowSuccessModal(true);
    setNewEmail("");
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Device Container (iPhone 14/15/16 Pro Frame) */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-[#F8FAF9] text-neutral-800 select-none">
        
        {/* Hidden File Input for Image Upload */}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handlePhotoUpload} 
          accept="image/*" 
          className="hidden" 
        />

        {/* =========================================
            HEADER KONDISIONAL
           ========================================= */}
        {activeView === "main" ? (
          /* Header Akun Utama (Curved Teal Banner dengan Avatar Bulat) */
          <div className="relative bg-[#086358] text-white pt-2 pb-6 px-4 flex flex-col items-center shrink-0">
            {/* iOS Status Bar */}
            <IPhoneStatusBar theme="light" time="9:41" />

            {/* Back button ke Beranda */}
            <div className="w-full flex items-center justify-start mt-1 mb-2">
              <Link
                href="/"
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center"
                aria-label="Kembali ke Beranda"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </Link>
            </div>

            {/* Profile Avatar Icon with Upload Button */}
            <div className="relative mb-2.5">
              <button 
                onClick={() => setShowPhotoOptionsModal(true)}
                className="w-20 h-20 rounded-full border-2 border-white/80 flex items-center justify-center bg-teal-800/50 shadow-inner overflow-hidden group cursor-pointer active:scale-95 transition-transform"
                title="Ubah Foto Profil"
              >
                {user.avatarUrl ? (
                  <img 
                    src={user.avatarUrl} 
                    alt={formData.namaLengkap} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    {/* Custom User Silhouette */}
                    <div className="w-7 h-7 rounded-full bg-white mb-1" />
                    <div className="w-12 h-5 rounded-t-full bg-white" />
                  </div>
                )}
              </button>
              {/* Badge Camera Button */}
              <button
                onClick={() => setShowPhotoOptionsModal(true)}
                className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-amber-400 text-neutral-900 border-2 border-[#086358] flex items-center justify-center shadow-md hover:bg-amber-300 active:scale-90 transition-all cursor-pointer"
                aria-label="Ganti Foto Profil"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Nama & User ID */}
            <h1 className="text-base font-bold tracking-wide text-white">
              {formData.namaLengkap}
            </h1>
            <p className="text-[11px] font-medium tracking-wider text-teal-100/90 mt-0.5">
              ID : {user.id || "AV05798"}
            </p>
          </div>
        ) : (
          /* Header Profile Detail (Data Diri) */
          <div className="bg-[#086358] text-white shrink-0">
            <IPhoneStatusBar theme="light" time="9:41" />
            <div className="pt-2 pb-3.5 px-4 flex items-center">
              <button
                onClick={() => setActiveView("main")}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center"
                aria-label="Kembali ke Menu Akun"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
              <h1 className="text-sm font-semibold tracking-wide ml-2 text-white">
                Profile
              </h1>
            </div>
          </div>
        )}

        {/* =========================================
            BODY CONTENT
           ========================================= */}
        <div className="flex-1 overflow-y-auto px-5 py-4 pb-24 scrollbar-none">
          {activeView === "main" ? (
            /* =========================================
                TAMPILAN 1: MENU UTAMA AKUN
               ========================================= */
            <div className="flex flex-col gap-4">
              {/* Section 1: Data Profile */}
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-[11px] font-medium text-neutral-400">
                    Data Profile
                  </span>
                  <div className="flex-1 h-[1px] bg-neutral-200" />
                </div>

                <div className="flex flex-col gap-2">
                  {/* Button Profile */}
                  <button
                    onClick={() => setActiveView("profile-detail")}
                    className="w-full bg-[#EAF7F4] hover:bg-[#d8f0eb] active:scale-[0.99] transition-all rounded-full px-4 py-2.5 flex items-center gap-3.5 text-left text-neutral-700 shadow-sm"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <CreditCard className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold">Profile</span>
                  </button>

                  {/* Button Alamat -> Ke Halaman /alamat */}
                  <Link
                    href="/alamat"
                    className="w-full bg-[#EAF7F4] hover:bg-[#d8f0eb] active:scale-[0.99] transition-all rounded-full px-4 py-2.5 flex items-center gap-3.5 text-left text-neutral-700 shadow-sm"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold">Alamat</span>
                  </Link>
                </div>
              </div>

              {/* Section 2: Pengaturan */}
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-[11px] font-medium text-neutral-400">
                    Pengaturan
                  </span>
                  <div className="flex-1 h-[1px] bg-neutral-200" />
                </div>

                <div className="flex flex-col gap-2">
                  {/* Ganti kata sandi */}
                  <button
                    onClick={() => setShowChangePasswordModal(true)}
                    className="w-full bg-[#EAF7F4] hover:bg-[#d8f0eb] active:scale-[0.99] transition-all rounded-full px-4 py-2.5 flex items-center gap-3.5 text-left text-neutral-700 shadow-sm"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold">Ganti kata sandi</span>
                  </button>

                  {/* Ganti email */}
                  <button
                    onClick={() => setShowChangeEmailModal(true)}
                    className="w-full bg-[#EAF7F4] hover:bg-[#d8f0eb] active:scale-[0.99] transition-all rounded-full px-4 py-2.5 flex items-center gap-3.5 text-left text-neutral-700 shadow-sm"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold">Ganti email</span>
                  </button>

                  {/* Bantuan */}
                  <div className="w-full bg-[#EAF7F4] hover:bg-[#d8f0eb] active:scale-[0.99] transition-all rounded-full px-4 py-2.5 flex items-center gap-3.5 text-left text-neutral-700 shadow-sm cursor-pointer">
                    <div className="w-6 h-6 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <HelpCircle className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold">Bantuan</span>
                  </div>

                  {/* Pedoman */}
                  <Link
                    href="/pedoman"
                    className="w-full bg-[#EAF7F4] hover:bg-[#d8f0eb] active:scale-[0.99] transition-all rounded-full px-4 py-2.5 flex items-center gap-3.5 text-left text-neutral-700 shadow-sm cursor-pointer"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <BookOpen className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold">Pedoman</span>
                  </Link>

                  {/* Keluar */}
                  <button
                    onClick={() => setShowLogoutModal(true)}
                    className="w-full bg-[#EAF7F4] hover:bg-red-50 hover:text-red-600 active:scale-[0.99] transition-all rounded-full px-4 py-2.5 flex items-center gap-3.5 text-left text-neutral-700 shadow-sm mt-1"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <LogOut className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold">Keluar</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* =========================================
                TAMPILAN 2: PROFILE (DATA DIRI)
               ========================================= */
            <div className="flex flex-col items-center">
              {/* Avatar di Data Diri */}
              <div className="relative mb-3 mt-1">
                <div 
                  onClick={() => setShowPhotoOptionsModal(true)}
                  className="w-20 h-20 rounded-full border-2 border-[#086358] flex items-center justify-center bg-teal-50 shadow-sm overflow-hidden cursor-pointer active:scale-95 transition-transform"
                >
                  {user.avatarUrl ? (
                    <img 
                      src={user.avatarUrl} 
                      alt={formData.namaLengkap} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-7 h-7 rounded-full bg-[#086358] mb-1" />
                      <div className="w-12 h-5 rounded-t-full bg-[#086358]" />
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowPhotoOptionsModal(true)}
                  className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#086358] text-white border-2 border-white flex items-center justify-center shadow-md hover:bg-[#064e45] active:scale-90 transition-all cursor-pointer"
                  aria-label="Ubah Foto"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              <h2 className="text-sm font-bold text-neutral-800 mb-4 tracking-tight">
                Data Diri
              </h2>

              <div className="w-full flex flex-col gap-3">
                {/* NIK */}
                <div className="flex flex-col border-b border-neutral-300 pb-1.5">
                  <label className="text-[10px] font-semibold text-neutral-700 mb-0.5">
                    NIK
                  </label>
                  <input
                    type="text"
                    value={formData.nik}
                    onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                    className="text-xs text-neutral-800 bg-transparent outline-none font-medium"
                  />
                </div>

                {/* Nama Lengkap */}
                <div className="flex flex-col border-b border-neutral-300 pb-1.5">
                  <label className="text-[10px] font-semibold text-neutral-700 mb-0.5">
                    Nama lengkap
                  </label>
                  <input
                    type="text"
                    value={formData.namaLengkap}
                    onChange={(e) => setFormData({ ...formData, namaLengkap: e.target.value })}
                    className="text-xs text-neutral-800 bg-transparent outline-none font-medium"
                  />
                </div>

                {/* Jenis Kelamin */}
                <div className="flex flex-col border-b border-neutral-300 pb-1.5">
                  <label className="text-[10px] font-semibold text-neutral-700 mb-0.5">
                    Jenis Kelamin
                  </label>
                  <input
                    type="text"
                    value={formData.jenisKelamin}
                    onChange={(e) => setFormData({ ...formData, jenisKelamin: e.target.value })}
                    className="text-xs text-neutral-800 bg-transparent outline-none font-medium"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col border-b border-neutral-300 pb-1.5">
                  <label className="text-[10px] font-semibold text-neutral-700 mb-0.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="text-xs text-neutral-800 bg-transparent outline-none font-medium"
                  />
                </div>

                {/* No. Telepon */}
                <div className="flex flex-col border-b border-neutral-300 pb-1.5">
                  <label className="text-[10px] font-semibold text-neutral-700 mb-0.5">
                    No. Telepon
                  </label>
                  <input
                    type="tel"
                    value={formData.noTelepon}
                    onChange={(e) => setFormData({ ...formData, noTelepon: e.target.value })}
                    className="text-xs text-neutral-800 bg-transparent outline-none font-medium"
                  />
                </div>

                {/* Tombol Ubah */}
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowConfirmUpdateModal(true)}
                    className="w-28 py-2 rounded-full bg-[#086358] hover:bg-[#064e45] text-white text-xs font-semibold shadow-sm active:scale-95 transition-all text-center"
                  >
                    Ubah
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <BottomNav activeTab="akun" />

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />

        {/* =========================================
            POPUP MODAL: KELUAR (LOGOUT)
           ========================================= */}
        {showLogoutModal && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
              <h3 className="text-sm font-bold text-neutral-900 mb-2">
                Keluar
              </h3>
              <p className="text-xs text-neutral-600 mb-6 font-medium">
                Apa anda Yakin ingin keluar dari akun anda
              </p>
              <div className="flex items-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-2 px-3 border border-neutral-300 text-neutral-700 rounded-full text-xs font-semibold hover:bg-neutral-50 active:scale-95 transition-all"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLogout}
                  className="flex-1 py-2 px-3 bg-[#086358] text-white rounded-full text-xs font-semibold hover:bg-[#064e45] active:scale-95 transition-all shadow-sm"
                >
                  Iya
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =========================================
            POPUP MODAL: KONFIRMASI UBAH PROFILE
           ========================================= */}
        {showConfirmUpdateModal && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
              <h3 className="text-sm font-bold text-neutral-900 mb-2">
                Data Diri
              </h3>
              <p className="text-xs text-neutral-600 mb-6 font-medium">
                Apa anda yakin ingin mengubah data diri anda
              </p>
              <div className="flex items-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => setShowConfirmUpdateModal(false)}
                  className="flex-1 py-2 px-3 border border-neutral-300 text-neutral-700 rounded-full text-xs font-semibold hover:bg-neutral-50 active:scale-95 transition-all"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="flex-1 py-2 px-3 bg-[#086358] text-white rounded-full text-xs font-semibold hover:bg-[#064e45] active:scale-95 transition-all shadow-sm"
                >
                  Iya
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =========================================
            POPUP MODAL: SUKSES (BERHASIL)
           ========================================= */}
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
                onClick={() => setShowSuccessModal(false)}
                className="w-full py-2 px-4 bg-[#086358] text-white rounded-full text-xs font-semibold hover:bg-[#064e45] active:scale-95 transition-all shadow-sm"
              >
                Selesai
              </button>
            </div>
          </div>
        )}

        {/* =========================================
            POPUP MODAL: GANTI KATA SANDI
           ========================================= */}
        {showChangePasswordModal && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[300px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center">
              <h3 className="text-sm font-bold text-neutral-900 mb-1">
                Ganti Kata Sandi
              </h3>
              <p className="text-[11px] text-neutral-500 mb-4 text-center">
                Masukkan kata sandi lama dan kata sandi baru Anda
              </p>
              <form onSubmit={handleSavePassword} className="w-full flex flex-col gap-2.5">
                <input
                  type="password"
                  required
                  placeholder="Kata Sandi Lama"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-[#F3F4F6] text-neutral-800 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#086358]"
                />
                <input
                  type="password"
                  required
                  placeholder="Kata Sandi Baru (min. 6 karakter)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#F3F4F6] text-neutral-800 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#086358]"
                />
                <input
                  type="password"
                  required
                  placeholder="Konfirmasi Kata Sandi Baru"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full bg-[#F3F4F6] text-neutral-800 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#086358]"
                />
                {passwordError && (
                  <p className="text-[10.5px] text-red-600 font-medium text-center">{passwordError}</p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangePasswordModal(false);
                      setPasswordError("");
                    }}
                    className="flex-1 py-2 border border-neutral-300 text-neutral-700 rounded-full text-xs font-semibold hover:bg-neutral-50 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#086358] text-white rounded-full text-xs font-semibold hover:bg-[#064e45] cursor-pointer"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================================
            POPUP MODAL: GANTI EMAIL
           ========================================= */}
        {showChangeEmailModal && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[300px] bg-white rounded-3xl p-6 shadow-2xl flex flex-col items-center">
              <h3 className="text-sm font-bold text-neutral-900 mb-1">
                Ganti Email
              </h3>
              <p className="text-[11px] text-neutral-500 mb-4 text-center">
                Masukkan alamat email baru Anda
              </p>
              <form onSubmit={handleSaveEmail} className="w-full flex flex-col gap-3">
                <input
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-[#F3F4F6] text-neutral-800 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#086358]"
                />
                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setShowChangeEmailModal(false)}
                    className="flex-1 py-2 border border-neutral-300 text-neutral-700 rounded-full text-xs font-semibold hover:bg-neutral-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#086358] text-white rounded-full text-xs font-semibold hover:bg-[#064e45]"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================================
            POPUP MODAL: PILIHAN UBAH FOTO PROFIL
           ========================================= */}
        {showPhotoOptionsModal && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-[320px] bg-white rounded-3xl p-5 shadow-2xl flex flex-col items-center animate-in slide-in-from-bottom-6 duration-200">
              <div className="w-10 h-1 bg-neutral-200 rounded-full mb-3 sm:hidden" />
              <h3 className="text-sm font-bold text-neutral-900 mb-1">
                Foto Profil
              </h3>
              <p className="text-[11px] text-neutral-500 mb-4 text-center">
                Pilih foto dari perangkat atau ambil foto baru
              </p>

              <div className="w-full flex flex-col gap-2">
                {/* Tombol Unggah Foto Baru */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 px-4 bg-[#EAF7F4] hover:bg-[#d8f0eb] active:scale-[0.98] rounded-2xl flex items-center gap-3 text-neutral-800 text-xs font-semibold transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-[#086358] text-white flex items-center justify-center shrink-0">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <span>Pilih dari Galeri / Dokumen</span>
                </button>

                {/* Tombol Hapus Foto Jika Ada */}
                {user.avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="w-full py-2.5 px-4 bg-red-50 hover:bg-red-100 active:scale-[0.98] rounded-2xl flex items-center gap-3 text-red-600 text-xs font-semibold transition-all"
                  >
                    <div className="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </div>
                    <span>Hapus Foto Profil</span>
                  </button>
                )}

                {/* Tombol Batal */}
                <button
                  type="button"
                  onClick={() => setShowPhotoOptionsModal(false)}
                  className="w-full mt-1 py-2 text-xs font-semibold text-neutral-500 hover:text-neutral-800 transition-colors"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
