"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  ChevronDown,
  CreditCard, 
  Lock, 
  Mail, 
  HelpCircle, 
  BookOpen, 
  LogOut, 
  Check, 
  AlertTriangle,
  Camera,
  Trash2,
  FileText,
  Star,
  Award,
  ShieldCheck,
  Briefcase,
  LayoutGrid,
  Bell,
  User as UserIcon,
  Wallet,
  ArrowUpRight,
  Info,
  CheckCircle2,
  X,
  Search
} from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useAuth } from "@/context/AuthContext";
import { getTherapistStats } from "@/lib/therapistOrderStore";
import { markProfileAsVisited } from "@/lib/therapistBadgeStore";
import { 
  getTherapistWallet, 
  withdrawWallet, 
  formatRupiah, 
  TherapistWallet 
} from "@/lib/therapistWalletStore";

type ActiveView = "main" | "profile-detail" | "informasi-lainnya" | "dompet" | "penarikan" | "bantuan";

function ProfilTerapisContent() {
  const router = useRouter();
  const { user, accounts, resetAccountPassword, updateUser, logout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeView, setActiveView] = useState<ActiveView>("main");

  // Data profil terapis murni riil dari akun login
  const [formData, setFormData] = useState({
    nik: user?.nik || "192980398901781739810913103193",
    namaLengkap: user?.name || "Antares Bima Kusuma",
    jenisKelamin: user?.gender || "Laki-laki",
    email: user?.email || "Antares01@gmail.com",
    noTelepon: user?.phone || "0822 2222 1123 2839",
    alamat: user?.kabupaten ? `Jl Janti Jaranan, Banguntapan, ${user.kabupaten}` : "Jl Janti Jaranan, Banguntapan, Yogyakarta",
    keahlian: "Tradisional, Refleksi, Deep Tissue",
    pengalaman: "Terdaftar Resmi",
    rating: "5.0",
    totalPesanan: 0,
    statusPenangguhan: "Tidak Dalam Penangguhan",
  });

  // Data Dompet & Penghasilan Real-Time
  const [wallet, setWallet] = useState<TherapistWallet>({
    balance: 0,
    totalEarnings: 0,
    transactions: [],
  });
  const [walletTab, setWalletTab] = useState<"income" | "withdraw">("income");
  const [bankSearch, setBankSearch] = useState("");
  const [addBankStep, setAddBankStep] = useState<"list" | "input" | "saved">("list");

  // Data Rekening Terdaftar (dari pendaftaran / akun terapis)
  const matchedAccInitial = accounts.find(
    (a) => a.email.toLowerCase() === (user?.email || "").toLowerCase()
  );
  const registeredBank = user?.bankName || matchedAccInitial?.bankName || "BCA";
  const registeredAccountNum = user?.bankAccountNumber || matchedAccInitial?.bankAccountNumber || "";
  const registeredAccountHolder =
    user?.bankAccountHolder || matchedAccInitial?.bankAccountHolder || user?.name || "Terapis";

  // State Ubah Rekening Bank di Data Profile
  const [isEditingBank, setIsEditingBank] = useState(false);
  const [bankFormData, setBankFormData] = useState({
    bankName: registeredBank,
    bankAccountNumber: registeredAccountNum,
    bankAccountHolder: registeredAccountHolder,
  });

  // Modal Tarik Dana & Multi-Rekening Bank
  const [showBankDropdown, setShowBankDropdown] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawBank, setWithdrawBank] = useState(registeredBank);
  const [withdrawAccount, setWithdrawAccount] = useState(registeredAccountNum);
  const [withdrawError, setWithdrawError] = useState("");

  interface BankAccountItem {
    id: string;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    isPrimary: boolean;
  }

  const [bankAccounts, setBankAccounts] = useState<BankAccountItem[]>(() => {
    const defaultList: BankAccountItem[] = [
      {
        id: "bank-default",
        bankName: registeredBank,
        accountNumber: registeredAccountNum,
        accountHolder: registeredAccountHolder,
        isPrimary: true,
      },
    ];
    if (typeof window !== "undefined") {
      try {
        const key = `pijatin_therapist_banks_${(user?.email || "default").toLowerCase()}`;
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore
      }
    }
    return defaultList;
  });

  const saveBankAccounts = (list: BankAccountItem[]) => {
    setBankAccounts(list);
    if (typeof window !== "undefined") {
      const key = `pijatin_therapist_banks_${(user?.email || "default").toLowerCase()}`;
      localStorage.setItem(key, JSON.stringify(list));
    }
    const primary = list.find((b) => b.isPrimary) || list[0];
    if (primary) {
      setWithdrawBank(primary.bankName);
      setWithdrawAccount(primary.accountNumber);
    }
  };

  const [showManageBanksModal, setShowManageBanksModal] = useState(false);
  const [newBankName, setNewBankName] = useState("BCA");
  const [newBankNumber, setNewBankNumber] = useState("");
  const [newBankHolder, setNewBankHolder] = useState("");
  const [bankError, setBankError] = useState("");

  // Ambil statistik real-time apa adanya dari histori pesanan terapis yang benar-benar selesai
  useEffect(() => {
    markProfileAsVisited();
    const currentName = user?.name || "Mitra Terapis";
    const stats = getTherapistStats(currentName);
    setFormData((prev) => ({
      ...prev,
      nik: user?.nik || prev.nik,
      namaLengkap: user?.name || prev.namaLengkap,
      jenisKelamin: user?.gender || prev.jenisKelamin,
      email: user?.email || prev.email,
      noTelepon: user?.phone || prev.noTelepon,
      // Total pesanan murni real dari pesanan yang diselesaikan
      totalPesanan: stats.completedOrdersCount,
      rating: stats.rating,
    }));

    const matchedAcc = accounts.find(
      (a) => a.email.toLowerCase() === (user?.email || "").toLowerCase()
    );
    const effectiveBank = user?.bankName || matchedAcc?.bankName || "BCA";
    const effectiveAccNum = user?.bankAccountNumber || matchedAcc?.bankAccountNumber || "";
    const effectiveHolder =
      user?.bankAccountHolder || matchedAcc?.bankAccountHolder || user?.name || "Terapis";

    setBankFormData({
      bankName: effectiveBank,
      bankAccountNumber: effectiveAccNum,
      bankAccountHolder: effectiveHolder,
    });

    if (typeof window !== "undefined" && user?.email) {
      const bankKey = `pijatin_therapist_banks_${user.email.toLowerCase()}`;
      let loadedBanks: BankAccountItem[] = [];
      try {
        const raw = localStorage.getItem(bankKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            loadedBanks = parsed;
          }
        }
      } catch {
        // ignore
      }

      const isAntaresEmail = user.email.toLowerCase() === "antares@pijat.in";
      const isStaleAntaresDefault =
        !isAntaresEmail &&
        loadedBanks.length === 1 &&
        loadedBanks[0].accountNumber === "8270192831" &&
        loadedBanks[0].accountHolder === "Antares Bima Kusuma";

      if (loadedBanks.length === 0 || isStaleAntaresDefault) {
        loadedBanks = [
          {
            id: "bank-registered",
            bankName: effectiveBank,
            accountNumber: effectiveAccNum || "-",
            accountHolder: effectiveHolder,
            isPrimary: true,
          },
        ];
        localStorage.setItem(bankKey, JSON.stringify(loadedBanks));
      }

      setBankAccounts(loadedBanks);
      const primary = loadedBanks.find((b) => b.isPrimary) || loadedBanks[0];
      if (primary) {
        setWithdrawBank(primary.bankName);
        setWithdrawAccount(primary.accountNumber);
      }
    } else {
      setWithdrawBank(effectiveBank);
      setWithdrawAccount(effectiveAccNum);
    }

    const updateWalletState = () => {
      setWallet(getTherapistWallet(user?.name));
    };
    updateWalletState();

    window.addEventListener("pijatin_wallet_updated", updateWalletState);
    return () => {
      window.removeEventListener("pijatin_wallet_updated", updateWalletState);
    };
  }, [user?.email, user?.name, user?.bankName, user?.bankAccountNumber, user?.bankAccountHolder, accounts]);

  // Modal Dialogs
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showConfirmUpdateModal, setShowConfirmUpdateModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showPhotoOptionsModal, setShowPhotoOptionsModal] = useState(false);

  // Modal Sandi & Email
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran foto maksimal 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64Url = uploadEvent.target?.result as string;
      updateUser({ avatarUrl: base64Url });
      setShowPhotoOptionsModal(false);
      setSuccessMessage("Foto profil berhasil diperbarui!");
      setShowSuccessModal(true);
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    updateUser({ avatarUrl: undefined });
    setShowPhotoOptionsModal(false);
    setSuccessMessage("Foto profil berhasil dihapus!");
    setShowSuccessModal(true);
  };

  const handleConfirmLogout = () => {
    logout();
    setShowLogoutModal(false);
    router.push("/login");
  };

  const handleSaveProfile = () => {
    updateUser({
      name: formData.namaLengkap,
      nik: formData.nik,
      gender: formData.jenisKelamin,
      email: formData.email,
      phone: formData.noTelepon,
      bankName: bankFormData.bankName,
      bankAccountNumber: bankFormData.bankAccountNumber,
      bankAccountHolder: bankFormData.bankAccountHolder,
    });
    setWithdrawBank(bankFormData.bankName);
    setWithdrawAccount(bankFormData.bankAccountNumber);
    setIsEditingBank(false);
    setShowConfirmUpdateModal(false);
    setSuccessMessage("Perubahan Data Profile & Rekening Berhasil Disimpan!");
    setShowSuccessModal(true);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError("");
    const amountNum = parseInt(withdrawAmount.replace(/\D/g, ""), 10);
    if (isNaN(amountNum) || amountNum <= 0) {
      setWithdrawError("Masukkan nominal yang valid");
      return;
    }
    if (amountNum < 50000) {
      setWithdrawError("Minimal penarikan adalah Rp50.000");
      return;
    }
    if (amountNum > wallet.balance) {
      setWithdrawError("Saldo tidak mencukupi untuk penarikan ini");
      return;
    }

    const ok = withdrawWallet(amountNum, withdrawBank, withdrawAccount, user?.name);
    if (ok) {
      setActiveView("dompet");
      setWithdrawAmount("");
      setSuccessMessage(`Penarikan dana sebesar ${formatRupiah(amountNum)} berhasil diproses ke rekening ${withdrawBank}!`);
      setShowSuccessModal(true);
    } else {
      setWithdrawError("Gagal memproses penarikan saldo");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoUpload}
      />

      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* HEADER HIJAU TEAL (Khas Terapis Sesuai Mockup Baru)                        */}
        {/* ========================================================================= */}
        <div className="bg-[#086358] text-white shrink-0 relative">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Top Bar Logo Terapis & Back */}
          <div className="px-5 pt-1 pb-1 flex items-center justify-between">
            {activeView !== "main" ? (
              <button
                type="button"
                onClick={() => setActiveView(activeView === "penarikan" ? "dompet" : "main")}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer"
                aria-label="Kembali"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                {activeView === "penarikan" && (
                  <span className="text-xs font-medium text-white">Penarikan Saldo</span>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => router.push("/terapis/dashboard")}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
                aria-label="Kembali ke Dashboard"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
            )}

            {/* Logo Infinity & Teks Terapis di Kanan Atas */}
            <div className="flex items-center gap-1.5">
              <svg
                className="w-6 h-3 text-white"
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
              <span className="text-[10px] font-semibold text-white tracking-wide">
                Terapis
              </span>
            </div>
          </div>

          {/* Avatar diletakkan di Header Hijau (Hanya saat view main) */}
          {activeView === "main" ? (
            <div className="pt-2 pb-0 flex flex-col items-center justify-center relative">
              <div className="relative z-20">
                <button
                  type="button"
                  onClick={() => setShowPhotoOptionsModal(true)}
                  className="w-22 h-22 rounded-full border-4 border-white bg-white shadow-md flex items-center justify-center overflow-hidden cursor-pointer group active:scale-95 transition-transform"
                  title="Ubah Foto Profil"
                >
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={formData.namaLengkap}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full border-2 border-[#086358] bg-white flex flex-col items-center justify-center text-[#086358]">
                      {/* Icon User Hijau Bersih */}
                      <div className="w-7 h-7 rounded-full bg-[#086358] mb-1" />
                      <div className="w-12 h-6 rounded-t-full bg-[#086358]" />
                    </div>
                  )}
                </button>
                {/* Kamera Mini Hijau */}
                <button
                  type="button"
                  onClick={() => setShowPhotoOptionsModal(true)}
                  className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#086358] text-white border-2 border-white flex items-center justify-center shadow-md active:scale-90 transition-all cursor-pointer"
                  aria-label="Ganti Foto"
                >
                  <Camera className="w-3 h-3 stroke-[2]" />
                </button>
              </div>
            </div>
          ) : (
            /* Ruang spacer hijau saat sub-halaman (dompet, data profile, dll) agar tombol back & topbar terlihat jelas */
            <div className={activeView === "penarikan" ? "h-10" : "h-4"} />
          )}
        </div>

        {/* ========================================================================= */}
        {/* WHITE SHEET CARD CONTAINER                                                */}
        {/* ========================================================================= */}
        <div className={`flex-1 bg-white rounded-t-[36px] overflow-hidden flex flex-col shadow-[0_-8px_25px_rgba(0,0,0,0.06)] relative z-10 ${
          activeView === "main" ? "-mt-11" : "-mt-2"
        }`}>
          
          {/* Scrollable Container */}
          <div className={`flex-1 overflow-y-auto px-5 pb-6 space-y-4 scrollbar-none ${
            activeView === "main" ? "pt-12" : "pt-4"
          }`}>
            
            {activeView === "main" ? (
              <>
                {/* Nama Terapis & Email */}
                <div className="text-center -mt-1 mb-1">
                  <h2 className="text-sm font-bold text-neutral-900 tracking-tight">
                    {formData.namaLengkap}
                  </h2>
                  <p className="text-[10px] text-neutral-400 mt-0.5">
                    {formData.email}
                  </p>
                </div>

                {/* =============================================================== */}
                {/* KARTU STATISTIK DUAL: TOTAL SALDO (WALLET) & TOTAL LAYANAN      */}
                {/* =============================================================== */}
                <div className="py-1">
                  <div className="flex items-center justify-around py-2.5 px-3 bg-white rounded-2xl border border-neutral-150 shadow-2xs">
                    
                    {/* Bagian Kiri: Total Saldo / Pendapatan */}
                    <button
                      type="button"
                      onClick={() => setActiveView("dompet")}
                      className="flex items-center gap-2.5 pr-3 text-left hover:opacity-85 active:scale-95 transition-all cursor-pointer"
                      title="Buka Dompet Terapis"
                    >
                      <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200/60 flex items-center justify-center text-[#086358] shrink-0">
                        <Wallet className="w-4 h-4 stroke-[2]" />
                      </div>
                      <div>
                        <span className="text-[8.5px] text-neutral-400 block font-medium uppercase tracking-wider">
                          Total Saldo
                        </span>
                        <span className="text-xs font-black text-neutral-900 tracking-tight">
                          {formatRupiah(wallet.balance)}
                        </span>
                      </div>
                    </button>

                    {/* Divider Vertikal */}
                    <div className="w-[1px] h-8 bg-neutral-200" />

                    {/* Bagian Kanan: Total Layanan / Pemesanan */}
                    <button
                      type="button"
                      onClick={() => router.push("/terapis/riwayat")}
                      className="flex items-center gap-2.5 pl-3 text-left hover:opacity-85 active:scale-95 transition-all cursor-pointer"
                      title="Lihat Riwayat Pesanan"
                    >
                      <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200/60 flex items-center justify-center text-[#086358] shrink-0">
                        <Award className="w-4 h-4 stroke-[2]" />
                      </div>
                      <div>
                        <span className="text-[8.5px] text-neutral-400 block font-medium uppercase tracking-wider">
                          Total Layanan
                        </span>
                        <span className="text-xs font-black text-neutral-900 tracking-tight">
                          {formData.totalPesanan} <span className="text-[10px] font-semibold text-neutral-600">Pemesanan</span>
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* =============================================================== */}
                {/* 5 MENU UTAMA SESUAI GAMBAR FIGMA BARU                           */}
                {/* 1. Data Profile                                                 */}
                {/* 2. Informasi Lainnya                                            */}
                {/* 3. Pedoman                                                      */}
                {/* 4. Ganti Password                                               */}
                {/* 5. Bantuan?                                                     */}
                {/* =============================================================== */}
                <div className="space-y-2.5 pt-1">
                  
                  {/* Menu 1: Data Profile */}
                  <button
                    type="button"
                    onClick={() => setActiveView("profile-detail")}
                    className="w-full bg-[#f6f7f8] hover:bg-[#eef2f2] active:scale-[0.99] transition-all rounded-2xl px-4 py-3 flex items-center gap-3.5 text-left text-neutral-800 shadow-2xs cursor-pointer border border-neutral-100"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <UserIcon className="w-4 h-4 stroke-[2]" />
                    </div>
                    <span className="text-xs font-bold tracking-tight">
                      Data Profile
                    </span>
                  </button>

                  {/* Menu 2: Informasi Lainnya */}
                  <button
                    type="button"
                    onClick={() => setActiveView("informasi-lainnya")}
                    className="w-full bg-[#f6f7f8] hover:bg-[#eef2f2] active:scale-[0.99] transition-all rounded-2xl px-4 py-3 flex items-center gap-3.5 text-left text-neutral-800 shadow-2xs cursor-pointer border border-neutral-100"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <Info className="w-4 h-4 stroke-[2.5]" />
                    </div>
                    <span className="text-xs font-bold tracking-tight">
                      Informasi Lainnya
                    </span>
                  </button>

                  {/* Menu 3: Pedoman */}
                  <button
                    type="button"
                    onClick={() => router.push("/pedoman/terapis")}
                    className="w-full bg-[#f6f7f8] hover:bg-[#eef2f2] active:scale-[0.99] transition-all rounded-2xl px-4 py-3 flex items-center gap-3.5 text-left text-neutral-800 shadow-2xs cursor-pointer border border-neutral-100"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <BookOpen className="w-4 h-4 stroke-[2]" />
                    </div>
                    <span className="text-xs font-bold tracking-tight">
                      Pedoman
                    </span>
                  </button>

                  {/* Menu 4: Ganti Password */}
                  <button
                    type="button"
                    onClick={() => {
                      setNewPassword("");
                      setConfirmNewPassword("");
                      setShowChangePasswordModal(true);
                    }}
                    className="w-full bg-[#f6f7f8] hover:bg-[#eef2f2] active:scale-[0.99] transition-all rounded-2xl px-4 py-3 flex items-center gap-3.5 text-left text-neutral-800 shadow-2xs cursor-pointer border border-neutral-100"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <Lock className="w-4 h-4 stroke-[2]" />
                    </div>
                    <span className="text-xs font-bold tracking-tight">
                      Ganti Password
                    </span>
                  </button>

                  {/* Menu 5: Bantuan? */}
                  <button
                    type="button"
                    onClick={() => setActiveView("bantuan")}
                    className="w-full bg-[#f6f7f8] hover:bg-[#eef2f2] active:scale-[0.99] transition-all rounded-2xl px-4 py-3 flex items-center gap-3.5 text-left text-neutral-800 shadow-2xs cursor-pointer border border-neutral-100"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#086358] flex items-center justify-center text-white shrink-0">
                      <HelpCircle className="w-4 h-4 stroke-[2]" />
                    </div>
                    <span className="text-xs font-bold tracking-tight">
                      Bantuan?
                    </span>
                  </button>
                </div>

                {/* Tombol Keluar Akun */}
                <div className="pt-1 pb-4 text-center">
                  <button
                    type="button"
                    onClick={() => setShowLogoutModal(true)}
                    className="text-[11px] font-semibold text-red-500 hover:text-red-700 active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar dari Akun Mitra</span>
                  </button>
                </div>
              </>
            ) : activeView === "profile-detail" ? (
              /* ================================================================= */
              /* SUB-VIEW: DATA PROFILE (Sesuai Mockup Gambar)                     */
              /* ================================================================= */
              <div className="pt-0 space-y-3.5">
                {/* Breadcrumb Header: < Profile > Detail */}
                <div className="flex items-center gap-1.5 pb-1">
                  <button
                    type="button"
                    onClick={() => setActiveView("main")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#086358] hover:opacity-80 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Profile</span>
                  </button>
                  <span className="text-xs text-neutral-400">&gt;</span>
                  <span className="text-xs font-bold text-[#086358]">Detail</span>
                </div>

                <div className="space-y-3">
                  {/* NIK KTP */}
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-neutral-800 mb-1">
                      NIK KTP
                    </label>
                    <input
                      type="text"
                      value={formData.nik}
                      onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#489F90] text-xs font-medium text-neutral-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#489F90]"
                    />
                  </div>

                  {/* Nama Lengkap */}
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-neutral-800 mb-1">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={formData.namaLengkap}
                      onChange={(e) => setFormData({ ...formData, namaLengkap: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#489F90] text-xs font-medium text-neutral-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#489F90]"
                    />
                  </div>

                  {/* Email */}
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-neutral-800 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#489F90] text-xs font-medium text-neutral-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#489F90]"
                    />
                  </div>

                  {/* Jenis Kelamin */}
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-neutral-800 mb-1">
                      Jenis Kelamin
                    </label>
                    <input
                      type="text"
                      value={formData.jenisKelamin}
                      onChange={(e) => setFormData({ ...formData, jenisKelamin: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#489F90] text-xs font-medium text-neutral-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#489F90]"
                    />
                  </div>

                  {/* Nomor WhatsApp */}
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-neutral-800 mb-1">
                      Nomor WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={formData.noTelepon}
                      onChange={(e) => setFormData({ ...formData, noTelepon: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#489F90] text-xs font-medium text-neutral-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#489F90]"
                    />
                  </div>

                  {/* Alamat */}
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-neutral-800 mb-1">
                      Alamat
                    </label>
                    <input
                      type="text"
                      value={formData.alamat}
                      onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#489F90] text-xs font-medium text-neutral-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#489F90]"
                    />
                  </div>

                  {/* Nomor Rekening dengan Bank Badge & Opsi Ubah */}
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-neutral-800">
                        Nomor Rekening
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsEditingBank(!isEditingBank)}
                        className="text-[10px] font-bold text-[#086358] hover:underline cursor-pointer"
                      >
                        {isEditingBank ? "Selesai" : "Ubah Rekening"}
                      </button>
                    </div>

                    {!isEditingBank ? (
                      <div 
                        onClick={() => setIsEditingBank(true)}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#489F90] bg-white flex items-center justify-between gap-2 cursor-pointer hover:bg-neutral-50/50 transition-colors"
                        title="Klik untuk mengubah rekening bank"
                      >
                        <span className="text-xs font-medium text-neutral-800 truncate">
                          {bankFormData.bankAccountNumber || registeredAccountNum || "427-202-285-5"} | {bankFormData.bankAccountHolder || registeredAccountHolder || formData.namaLengkap}
                        </span>
                        {/* Logo / Badge Bank */}
                        <div className="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200">
                          <svg className="w-3.5 h-3.5 text-blue-800" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none" />
                            <path d="M12 7l2 4h4l-3 3 1.5 4.5L12 16l-4.5 2.5L9 14l-3-3h4z" />
                          </svg>
                          <span className="text-[10px] font-black tracking-tight text-blue-900">
                            {bankFormData.bankName || registeredBank || "BCA"}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl border border-[#489F90] bg-emerald-50/20 space-y-2">
                        <div>
                          <label className="text-[9.5px] font-semibold text-neutral-500 mb-0.5 block">
                            Bank Tujuan
                          </label>
                          <select
                            value={bankFormData.bankName}
                            onChange={(e) => setBankFormData({ ...bankFormData, bankName: e.target.value })}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-300 bg-white font-medium text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#086358]"
                          >
                            <option value="BCA">Bank BCA</option>
                            <option value="Mandiri">Bank Mandiri</option>
                            <option value="BRI">Bank BRI</option>
                            <option value="BNI">Bank BNI</option>
                            <option value="BSI">Bank Syariah Indonesia (BSI)</option>
                            <option value="CIMB">CIMB Niaga</option>
                            <option value="SeaBank">SeaBank</option>
                            <option value="Jago">Bank Jago</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[9.5px] font-semibold text-neutral-500 mb-0.5 block">
                            Nomor Rekening
                          </label>
                          <input
                            type="text"
                            value={bankFormData.bankAccountNumber}
                            onChange={(e) => setBankFormData({ ...bankFormData, bankAccountNumber: e.target.value })}
                            placeholder="Contoh: 8270192831"
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-300 bg-white font-medium text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#086358]"
                          />
                        </div>
                        <div>
                          <label className="text-[9.5px] font-semibold text-neutral-500 mb-0.5 block">
                            Nama Pemilik Rekening
                          </label>
                          <input
                            type="text"
                            value={bankFormData.bankAccountHolder}
                            onChange={(e) => setBankFormData({ ...bankFormData, bankAccountHolder: e.target.value })}
                            placeholder="Sesuai buku tabungan"
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-300 bg-white font-medium text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#086358]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Divider Keterangan */}
                  <div className="pt-2 flex items-center gap-2">
                    <span className="text-xs font-bold text-neutral-800 shrink-0">
                      Keterangan
                    </span>
                    <div className="flex-1 h-[1px] bg-neutral-300" />
                  </div>

                  {/* Status */}
                  <div className="flex flex-col">
                    <label className="text-[11px] font-bold text-neutral-800 mb-1">
                      Status
                    </label>
                    <div className="w-full px-3.5 py-2 rounded-xl border border-[#489F90] bg-white text-xs font-medium text-neutral-800">
                      {formData.statusPenangguhan || "Tidak Dalam Penangguhan"}
                    </div>
                  </div>

                  {/* Tombol Ubah Data */}
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => setShowConfirmUpdateModal(true)}
                      className="w-full py-2.5 rounded-xl bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold shadow-xs active:scale-[0.99] transition-all text-center cursor-pointer"
                    >
                      Ubah Data
                    </button>
                  </div>
                </div>
              </div>
            ) : activeView === "informasi-lainnya" ? (
              /* ================================================================= */
              /* SUB-VIEW: INFORMASI LAINNYA (Sertifikasi, Verifikasi, dll)        */
              /* ================================================================= */
              <div className="pt-2 space-y-3.5">
                <div className="border-b border-neutral-200 pb-2">
                  <h3 className="text-xs font-bold text-neutral-900">
                    Informasi Lainnya
                  </h3>
                  <p className="text-[10px] text-neutral-500">
                    Status sertifikasi, kelayakan kerja, dan legalitas kemitraan
                  </p>
                </div>

                <div className="bg-[#f6f7f8] rounded-2xl p-3.5 space-y-1.5 border border-neutral-200/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900">Sertifikat Resmi Pijat Sehat</span>
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Terverifikasi
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-500">Lembaga Sertifikasi Profesi Nasional (BNSP) No: REG-77291</p>
                </div>

                <div className="bg-[#f6f7f8] rounded-2xl p-3.5 space-y-1.5 border border-neutral-200/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900">SKCK Aktif Kepolisian</span>
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Valid s/d 2027
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-500">Polda D.I. Yogyakarta</p>
                </div>

                <div className="bg-[#f6f7f8] rounded-2xl p-3.5 space-y-1.5 border border-neutral-200/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900">Skrining Kesehatan Berkala</span>
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Sehat & Higienis
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-500">Bebas penyakit menular & siap melayani klien</p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveView("dompet")}
                    className="w-full py-2.5 rounded-2xl bg-[#086358] text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#064e45] active:scale-95 transition-all cursor-pointer shadow-xs"
                  >
                    <Wallet className="w-4 h-4" />
                    <span>Lihat Rincian Dompet & Gaji</span>
                  </button>
                </div>
              </div>
            ) : activeView === "dompet" ? (
              /* ================================================================= */
              /* SUB-VIEW: DOMPET & RINCIAN GAJI TERAPIS                          */
              /* ================================================================= */
              <div className="pt-2 space-y-4">
                <div className="bg-gradient-to-br from-[#086358] to-[#0d7d70] rounded-2xl p-4 text-white shadow-md">
                  <span className="text-[10px] text-teal-100 uppercase font-semibold tracking-wider">
                    Saldo Aktif Siap Tarik
                  </span>
                  <div className="flex items-baseline justify-between mt-1">
                    <h2 className="text-2xl font-black tracking-tight">
                      {formatRupiah(wallet.balance)}
                    </h2>
                    <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-medium">
                      Otomatis Cair Saat Selesai
                    </span>
                  </div>

                  {/* Box Info Rekening Tujuan Terdaftar */}
                  {(() => {
                    const primaryBank = bankAccounts.find((b) => b.isPrimary) || bankAccounts[0];
                    return (
                      <div className="mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between text-left text-white/90">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">
                            ✓
                          </div>
                          <div className="text-[10px] leading-tight">
                            <span className="text-white/70 block text-[8.5px]">Rekening Pencairan Utama:</span>
                            <span className="font-bold text-white">
                              Bank {primaryBank?.bankName || withdrawBank} • {primaryBank?.accountNumber || withdrawAccount}
                            </span>
                            <span className="text-white/80 block text-[9px]">
                              a.n {primaryBank?.accountHolder || registeredAccountHolder}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowManageBanksModal(true)}
                          className="text-[9px] bg-white/20 hover:bg-white/30 border border-white/30 text-white px-2.5 py-1 rounded-full font-bold cursor-pointer transition-all"
                        >
                          Kelola Bank
                        </button>
                      </div>
                    );
                  })()}

                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setWithdrawError("");
                        setShowBankDropdown(false);
                        setActiveView("penarikan");
                      }}
                      className="flex-1 py-2 bg-white text-[#086358] text-xs font-bold rounded-xl active:scale-95 transition-all text-center cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Tarik Saldo</span>
                    </button>
                  </div>
                </div>

                {/* Info Sistem Pembayaran */}
                <div className="p-3 bg-teal-50 border border-teal-200/80 rounded-2xl text-[10.5px] text-[#086358] leading-relaxed">
                  <p className="font-bold mb-0.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Alur Gaji & Pembayaran Klien
                  </p>
                  Customer membayar ke rekening resmi <strong>Pijat.In</strong> di awal pesanan. Saat Anda menekan tombol <strong>Selesai</strong> setelah pijatan, bagi hasil bersih otomatis langsung masuk ke saldo dompet di atas detik itu juga.
                </div>

                {/* Riwayat Mutasi Dompet */}
                <div>
                  <h4 className="text-xs font-bold text-neutral-900 mb-2.5">
                    Riwayat Transaksi Dompet
                  </h4>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <button
                      type="button"
                      onClick={() => setWalletTab("income")}
                      className={`py-2 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
                        walletTab === "income"
                          ? "bg-[#086358] text-white shadow-sm"
                          : "bg-white text-[#086358] border border-[#086358]"
                      }`}
                    >
                      Pemasukan
                    </button>
                    <button
                      type="button"
                      onClick={() => setWalletTab("withdraw")}
                      className={`py-2 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
                        walletTab === "withdraw"
                          ? "bg-[#086358] text-white shadow-sm"
                          : "bg-white text-[#086358] border border-[#086358]"
                      }`}
                    >
                      Pencairan
                    </button>
                  </div>
                  {wallet.transactions.filter((tx) => tx.type === walletTab).length === 0 ? (
                    <div className="p-4 bg-[#f6f7f8] rounded-xl border border-dashed border-neutral-300 text-center text-xs text-neutral-500">
                      {walletTab === "income"
                        ? "Belum ada riwayat pemasukan. Selesaikan pesanan layanan untuk mulai menerima saldo penghasilan."
                        : "Belum ada riwayat pencairan saldo."}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {wallet.transactions
                        .filter((tx) => tx.type === walletTab)
                        .map((tx) => (
                        <div
                          key={tx.id}
                          className="p-3 bg-[#f6f7f8] rounded-xl border border-neutral-150 flex items-center justify-between"
                        >
                          <div>
                            <p className="text-xs font-bold text-neutral-800">
                              {tx.title}
                            </p>
                            <p className="text-[9.5px] text-neutral-400 mt-0.5">
                              {tx.date}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-bold ${
                              tx.type === "income" ? "text-emerald-700" : "text-neutral-700"
                            }`}
                          >
                            {tx.type === "income" ? `+${formatRupiah(tx.amount)}` : formatRupiah(tx.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : activeView === "penarikan" ? (
              /* ================================================================= */
              /* SUB-VIEW: PENARIKAN SALDO (Sesuai Mockup Gambar)                  */
              /* ================================================================= */
              <form onSubmit={handleWithdrawSubmit} className="pt-2 px-1 flex flex-col justify-between min-h-[540px]">
                <div className="space-y-6">
                  {/* Cairkan ke Rekening & Dropdown Bank */}
                  <div className="relative">
                    <p className="text-[11px] text-neutral-700 font-medium">
                      Cairkan ke Rekening :{" "}
                      <span className="font-semibold text-neutral-900">
                        {bankAccounts.find((b) => b.bankName === withdrawBank && b.accountNumber === withdrawAccount)?.accountHolder || registeredAccountHolder}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowBankDropdown((prev) => !prev)}
                      className="mt-1.5 w-full flex items-center justify-between py-1 text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-[13px] font-semibold text-[#1b8a6b] tracking-wide">
                          {withdrawAccount}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#163a70]">
                          {(() => {
                            const bLower = withdrawBank.toLowerCase();
                            const logoPath = bLower.includes("bca")
                              ? "/banks/bca.svg"
                              : bLower.includes("bri")
                              ? "/banks/bri.svg"
                              : bLower.includes("bni")
                              ? "/banks/bni.svg"
                              : bLower.includes("mandiri")
                              ? "/banks/livin.svg"
                              : bLower.includes("jatim")
                              ? "/banks/bankjatim.svg"
                              : bLower.includes("seabank")
                              ? "/banks/seabank.svg"
                              : bLower.includes("bsi")
                              ? "/banks/bsi.svg"
                              : null;
                            return logoPath ? (
                              <img src={logoPath} alt={withdrawBank} className="h-3.5 w-auto object-contain" />
                            ) : (
                              <span>{withdrawBank}</span>
                            );
                          })()}
                        </span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-neutral-500 group-hover:text-neutral-800 transition-colors" />
                    </button>

                    {showBankDropdown && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-neutral-200 rounded-2xl shadow-lg z-30 overflow-hidden divide-y divide-neutral-100">
                        {bankAccounts.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setWithdrawBank(b.bankName);
                              setWithdrawAccount(b.accountNumber);
                              setShowBankDropdown(false);
                            }}
                            className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between hover:bg-teal-50/70 transition-colors cursor-pointer ${
                              b.bankName === withdrawBank && b.accountNumber === withdrawAccount ? "bg-teal-50/50" : ""
                            }`}
                          >
                            <div>
                              <p className="text-[11px] font-bold text-neutral-800">
                                {b.accountNumber} • {b.bankName}
                              </p>
                              <p className="text-[9.5px] text-neutral-500">a.n {b.accountHolder}</p>
                            </div>
                            {b.isPrimary && (
                              <span className="text-[8.5px] font-bold text-[#086358] bg-teal-100 px-1.5 py-0.5 rounded-full">
                                Utama
                              </span>
                            )}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setShowBankDropdown(false);
                            setShowManageBanksModal(true);
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-[11px] font-bold text-[#086358] hover:bg-teal-50 cursor-pointer"
                        >
                          + Tambah Rekening Baru
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Nominal Besar di Tengah */}
                  <div className="text-center pt-2 pb-1">
                    <button
                      type="button"
                      onClick={() => setWithdrawAmount(wallet.balance.toString())}
                      className="cursor-pointer group"
                      title="Klik untuk isi seluruh saldo"
                    >
                      <p className="text-[26px] font-bold text-neutral-900 tracking-tight group-hover:text-[#086358] transition-colors">
                        Rp. {Number(withdrawAmount || 0).toLocaleString("id-ID")}
                      </p>
                    </button>
                    {withdrawError && (
                      <p className="text-[10.5px] text-red-600 font-medium mt-1.5">{withdrawError}</p>
                    )}
                  </div>

                  {/* Keypad Angka 3x4 Bersih */}
                  <div className="grid grid-cols-3 gap-y-4 gap-x-2 pt-2">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          if (key === ".") {
                            setWithdrawAmount("");
                          } else if (key === "⌫") {
                            setWithdrawAmount((prev) => prev.slice(0, -1));
                          } else {
                            setWithdrawAmount((prev) => (prev === "0" ? key : prev + key));
                          }
                        }}
                        className={`h-12 rounded-xl text-lg font-medium flex items-center justify-center hover:bg-neutral-100 active:bg-neutral-200 transition-colors cursor-pointer ${
                          key === "⌫" ? "text-neutral-400 text-sm" : "text-neutral-600"
                        }`}
                      >
                        {key}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tombol Lanjutkan */}
                <button
                  type="submit"
                  className="w-full py-3 mt-4 rounded-xl bg-[#086358] text-white text-xs font-semibold hover:bg-[#064e45] active:scale-[0.98] transition-all cursor-pointer shadow-xs"
                >
                  Lanjutkan
                </button>
              </form>
            ) : (
              /* ================================================================= */
              /* SUB-VIEW: BANTUAN & CS (Sesuai Mockup Gambar)                     */
              /* ================================================================= */
              <div className="pt-0 space-y-4">
                {/* Header Back & Label: < Bantuan */}
                <div className="flex items-center gap-1.5 pb-1">
                  <button
                    type="button"
                    onClick={() => setActiveView("main")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-800 hover:opacity-80 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span className="font-medium text-neutral-800">Bantuan</span>
                  </button>
                </div>

                <div className="space-y-3.5">
                  {/* Pilihan 1: WhatsApp */}
                  <a
                    href="https://wa.me/6281234567890"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-[#f6f7f8] hover:bg-[#eceeed] active:scale-[0.99] transition-all rounded-2xl p-4 flex items-center gap-3.5 text-neutral-800 border border-neutral-150 shadow-2xs block"
                  >
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-emerald-500 shrink-0">
                      <svg className="w-6 h-6 fill-emerald-500" viewBox="0 0 24 24">
                        <path d="M12.031 2C6.516 2 2.019 6.47 2.019 11.956c0 1.944.566 3.76 1.547 5.293L2 22l4.918-1.524a9.92 9.92 0 005.113 1.443c5.515 0 10.012-4.47 10.012-9.963C22.043 6.47 17.546 2 12.031 2zm0 18.257c-1.619 0-3.14-.46-4.45-1.258l-.32-.193-2.923.906.924-2.83-.21-.334a8.196 8.196 0 01-1.325-4.592c0-4.545 3.738-8.243 8.304-8.243 4.566 0 8.304 3.698 8.304 8.243 0 4.546-3.738 8.243-8.304 8.243zm4.56-6.177c-.25-.125-1.478-.727-1.708-.81-.229-.083-.396-.125-.563.125-.166.25-.646.81-.791.977-.146.167-.292.188-.542.063a6.85 6.85 0 01-2.01-1.238 7.56 7.56 0 01-1.39-1.73c-.146-.25-.015-.386.11-.51.114-.114.25-.292.375-.438.125-.146.167-.25.25-.417.083-.166.042-.312-.02-.437-.063-.125-.563-1.354-.771-1.854-.203-.487-.41-.42-.563-.428l-.48-.008c-.166 0-.437.063-.666.312-.229.25-.875.854-.875 2.083 0 1.229.896 2.417 1.021 2.583.125.167 1.764 2.694 4.275 3.777.597.258 1.064.412 1.428.528.601.191 1.147.164 1.579.1.481-.072 1.478-.604 1.687-1.188.208-.583.208-1.083.146-1.188-.063-.104-.229-.167-.479-.292z"/>
                      </svg>
                    </div>
                    <span className="text-xs font-bold text-neutral-800">
                      WhatsApp
                    </span>
                  </a>

                  {/* Pilihan 2: Email */}
                  <a
                    href="mailto:support@pijat.in"
                    className="w-full bg-[#f6f7f8] hover:bg-[#eceeed] active:scale-[0.99] transition-all rounded-2xl p-4 flex items-center gap-3.5 text-neutral-800 border border-neutral-150 shadow-2xs block"
                  >
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-emerald-600 shrink-0">
                      <Mail className="w-6 h-6 stroke-[2]" />
                    </div>
                    <span className="text-xs font-bold text-neutral-800">
                      Email
                    </span>
                  </a>
                </div>
              </div>
            )}

          </div>

          {/* =================================================================== */}
          {/* BOTTOM NAVIGATION BAR TERAPIS (Active pada Profil)                  */}
          {/* =================================================================== */}
          <div className="bg-[#086358] py-2 px-8 flex items-center justify-around text-white shrink-0">
            {/* Nav 1: Dashboard */}
            <button
              type="button"
              onClick={() => router.push("/terapis/dashboard")}
              className="p-1.5 flex flex-col items-center opacity-70 hover:opacity-100 transition-all cursor-pointer"
              title="Dashboard"
            >
              <LayoutGrid className="w-5 h-5 stroke-[2]" />
            </button>

            {/* Nav 2: Notifikasi */}
            <button
              type="button"
              onClick={() => router.push("/terapis/notifikasi")}
              className="p-1.5 relative flex flex-col items-center opacity-70 hover:opacity-100 transition-all cursor-pointer"
              title="Notifikasi"
            >
              <div className="relative">
                <Bell className="w-5 h-5 stroke-[2]" />
                <span className="absolute 0 top-0 right-0 w-1.5 h-1.5 rounded-full bg-red-500 ring-2 ring-[#086358]" />
              </div>
            </button>

            {/* Nav 3: Profil Terapis (Aktif) */}
            <button
              type="button"
              onClick={() => setActiveView("main")}
              className="p-1.5 flex flex-col items-center opacity-100 transition-all cursor-pointer"
              title="Profil"
            >
              <UserIcon className="w-5 h-5 stroke-[2]" />
              <span className="w-6 h-0.5 bg-white rounded-full mt-1" />
            </button>
          </div>

          {/* iOS Home Indicator Bar */}
          <div className="bg-[#086358] pb-1 flex justify-center">
            <div className="w-32 h-1 bg-white/40 rounded-full" />
          </div>

        </div>

        {/* ========================================================================= */}
        {/* MODAL GANTI PASSWORD                                                      */}
        {/* ========================================================================= */}
        {showChangePasswordModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[290px] bg-white rounded-2xl p-5 space-y-3 shadow-2xl">
              <h3 className="text-xs font-bold text-neutral-900 text-center">Ganti Password Terapis</h3>
              <input
                type="password"
                placeholder="Password lama"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#086358]"
              />
              <input
                type="password"
                placeholder="Password baru (min. 6 karakter)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#086358]"
              />
              <input
                type="password"
                placeholder="Konfirmasi password baru"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full text-xs p-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:border-[#086358]"
              />
              {passwordError && (
                <p className="text-[10.5px] text-red-600 font-medium text-center">{passwordError}</p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowChangePasswordModal(false);
                    setPasswordError("");
                  }}
                  className="flex-1 py-2 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-600 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPasswordError("");
                    const currentAcc = accounts.find(
                      (a) => a.email.toLowerCase() === (user?.email || "").toLowerCase()
                    );
                    if (currentAcc && currentAcc.password !== oldPassword.trim()) {
                      setPasswordError("Password lama tidak sesuai.");
                      return;
                    }
                    if (newPassword.trim().length < 6) {
                      setPasswordError("Password baru minimal 6 karakter.");
                      return;
                    }
                    if (newPassword.trim() !== confirmNewPassword.trim()) {
                      setPasswordError("Konfirmasi password baru tidak cocok!");
                      return;
                    }
                    if (user?.email) {
                      resetAccountPassword(user.email, newPassword.trim());
                    }
                    setShowChangePasswordModal(false);
                    setOldPassword("");
                    setNewPassword("");
                    setConfirmNewPassword("");
                    setSuccessMessage("Password berhasil diperbarui!");
                    setShowSuccessModal(true);
                  }}
                  className="flex-1 py-2 rounded-full bg-[#086358] text-white text-xs font-bold cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL KELOLA REKENING BANK (TAMBAH / HAPUS / UTAMA)                       */}
        {/* ========================================================================= */}
        {showManageBanksModal && (
          <div className="absolute inset-0 z-50 bg-white flex flex-col animate-in fade-in duration-200">
            <div className="bg-[#086358] text-white shrink-0">
              <IPhoneStatusBar theme="light" time="9:41" />
            </div>
            <div className="px-5 pt-3 pb-2 flex items-center justify-between shrink-0 bg-white">
              <button
                type="button"
                onClick={() => {
                  if (addBankStep === "input" || addBankStep === "saved") {
                    setAddBankStep("list");
                    setBankError("");
                  } else {
                    setShowManageBanksModal(false);
                    setBankError("");
                  }
                }}
                className="flex items-center gap-1.5 -ml-1 text-neutral-800 hover:opacity-75 cursor-pointer"
                aria-label="Kembali"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2]" />
                <span className="text-[11px] font-medium text-neutral-800">
                  {addBankStep === "saved" ? "Rekening Tersimpan" : "Tambah Bank Baru"}
                </span>
              </button>
              {addBankStep === "list" && (
                <button
                  type="button"
                  onClick={() => setAddBankStep("saved")}
                  className="text-[9.5px] font-semibold text-[#086358] bg-teal-50 px-2.5 py-1 rounded-full hover:bg-teal-100 cursor-pointer"
                >
                  Rekening ({bankAccounts.length})
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-5 pt-1 pb-6 scrollbar-none">
              {addBankStep === "saved" ? (
                <div className="space-y-2.5 pt-2">
                  {bankAccounts.map((b) => (
                    <div
                      key={b.id}
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                        b.isPrimary ? "bg-teal-50/70 border-teal-300" : "bg-neutral-50 border-neutral-200"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-neutral-900">
                            {b.bankName} - {b.accountNumber}
                          </span>
                          {b.isPrimary && (
                            <span className="text-[8.5px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-full">
                              Utama
                            </span>
                          )}
                        </div>
                        <p className="text-[9.5px] text-neutral-500 truncate">a.n {b.accountHolder}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!b.isPrimary && (
                          <button
                            type="button"
                            onClick={() => {
                              saveBankAccounts(
                                bankAccounts.map((item) => ({
                                  ...item,
                                  isPrimary: item.id === b.id,
                                }))
                              );
                            }}
                            className="text-[9.5px] font-bold text-[#086358] bg-white border border-teal-200 px-2 py-1 rounded-lg hover:bg-teal-50 cursor-pointer"
                          >
                            Utama
                          </button>
                        )}
                        {bankAccounts.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const filtered = bankAccounts.filter((item) => item.id !== b.id);
                              if (b.isPrimary && filtered.length > 0) {
                                filtered[0].isPrimary = true;
                              }
                              saveBankAccounts(filtered);
                            }}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                            title="Hapus Rekening"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : addBankStep === "list" ? (
                <div className="space-y-3">
                  <p className="text-[11px] font-bold text-neutral-900">List Bank</p>

                  {/* 3x2 Grid Bank Populer dengan Logo Resmi di Dalam Lingkaran */}
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { name: "BCA", logo: "/banks/bca.svg" },
                      { name: "BRI", logo: "/banks/bri.svg" },
                      { name: "BNI", logo: "/banks/bni.svg" },
                      { name: "Bank Jatim", logo: "/banks/bankjatim.svg" },
                      { name: "Mandiri", logo: "/banks/livin.svg" },
                      { name: "SeaBank", logo: "/banks/seabank.svg" },
                    ].map((bank) => (
                      <button
                        key={bank.name}
                        type="button"
                        onClick={() => {
                          setNewBankName(bank.name);
                          setAddBankStep("input");
                        }}
                        className="aspect-square bg-[#fafafa] hover:bg-teal-50/50 rounded-xl flex items-center justify-center cursor-pointer transition-all active:scale-95"
                        title={bank.name}
                      >
                        <div className="w-15 h-15 rounded-full bg-white border border-neutral-300 flex items-center justify-center p-2.5">
                          <img
                            src={bank.logo}
                            alt={bank.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Search Input Cari Rekening */}
                  <div className="relative flex items-center bg-[#f6f7f8] rounded-full h-9 px-4">
                    <input
                      type="text"
                      placeholder="Cari rekening"
                      value={bankSearch}
                      onChange={(e) => setBankSearch(e.target.value)}
                      className="w-full bg-transparent text-[11px] text-neutral-800 placeholder:text-neutral-400 text-center focus:outline-none pr-5"
                    />
                    <Search className="w-4 h-4 text-[#086358] shrink-0" />
                  </div>

                  {/* Label Semua Bank */}
                  <p className="text-[9.5px] font-semibold text-neutral-700 pt-1">Semua Bank</p>

                  {/* Daftar Semua Bank */}
                  <div className="divide-y divide-neutral-100">
                    {[
                      { name: "Allo Bank", logo: "/banks/allo.svg" },
                      { name: "Amar Bank", logo: "/banks/amar.svg" },
                      { name: "BANK ACEH", logo: "/banks/bank-aceh.svg" },
                      { name: "BANK ACEH SYARIAH", logo: "/banks/bank-aceh-syariah.svg" },
                      { name: "BANK ANZ INDONESIA", logo: "/banks/bank-anz.svg" },
                      { name: "Bank BSI", logo: "/banks/bsi.svg" },
                      { name: "CIMB Niaga", logo: "/banks/cimb.svg" },
                      { name: "Danamon", logo: "/banks/danamon.svg" },
                      { name: "GoPay / OVO", logo: "/banks/gopay.svg" },
                    ]
                      .filter((b) => b.name.toLowerCase().includes(bankSearch.trim().toLowerCase()))
                      .map((b) => (
                        <button
                          key={b.name}
                          type="button"
                          onClick={() => {
                            setNewBankName(b.name);
                            setAddBankStep("input");
                          }}
                          className="w-full py-2.5 text-left text-[11.5px] font-normal text-neutral-800 hover:bg-neutral-50 flex items-center gap-3 cursor-pointer"
                        >
                          <span className="w-6 h-6 rounded-full border border-neutral-200 bg-white p-1 flex items-center justify-center shrink-0">
                            <img src={b.logo} alt={b.name} className="w-full h-full object-contain" />
                          </span>
                          <span>{b.name}</span>
                        </button>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4 pt-1 flex flex-col justify-between min-h-[600px]">
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10.5px] font-bold text-neutral-800 block mb-1.5">
                        Bank Tujuan
                      </label>
                      <button
                        type="button"
                        onClick={() => setAddBankStep("list")}
                        className="w-full h-10 px-3.5 rounded-xl bg-[#f6f7f8] border border-neutral-200 flex items-center justify-between text-xs font-semibold text-neutral-800 cursor-pointer"
                      >
                        <span>{newBankName}</span>
                        <ChevronDown className="w-4 h-4 text-[#086358]" />
                      </button>
                    </div>

                    <div>
                      <label className="text-[10.5px] font-bold text-neutral-800 block mb-1.5">
                        Nomor Rekening
                      </label>
                      <input
                        type="text"
                        placeholder="Masukkan nomor rekening"
                        value={newBankNumber}
                        onChange={(e) => setNewBankNumber(e.target.value.replace(/[^0-9]/g, ""))}
                        className="w-full h-10 px-3.5 text-xs bg-[#f6f7f8] border border-neutral-200 rounded-xl focus:outline-none focus:border-[#086358]"
                      />
                    </div>

                    <div>
                      <label className="text-[10.5px] font-bold text-neutral-800 block mb-1.5">
                        Nama Pemilik Rekening
                      </label>
                      <input
                        type="text"
                        placeholder={registeredAccountHolder}
                        value={newBankHolder}
                        onChange={(e) => setNewBankHolder(e.target.value)}
                        className="w-full h-10 px-3.5 text-xs bg-[#f6f7f8] border border-neutral-200 rounded-xl focus:outline-none focus:border-[#086358]"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="w-4 h-4 rounded-sm bg-[#086358] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                        !
                      </span>
                      <p className="text-[10px] text-neutral-600">
                        Pastikan kembali nomor rekening sudah sesuai.
                      </p>
                    </div>

                    {bankError && (
                      <p className="text-[10.5px] text-red-600 font-medium">{bankError}</p>
                    )}

                    {/* Keypad Angka 3x4 */}
                    <div className="grid grid-cols-3 gap-y-3 gap-x-2 pt-3">
                      {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            if (key === ".") {
                              setNewBankNumber("");
                            } else if (key === "⌫") {
                              setNewBankNumber((prev) => prev.slice(0, -1));
                            } else {
                              setNewBankNumber((prev) => prev + key);
                            }
                          }}
                          className={`h-11 rounded-xl text-lg font-medium flex items-center justify-center hover:bg-neutral-100 active:bg-neutral-200 transition-colors cursor-pointer ${
                            key === "⌫" ? "text-neutral-400 text-sm" : "text-neutral-600"
                          }`}
                        >
                          {key}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setBankError("");
                      if (newBankNumber.trim().length < 6) {
                        setBankError("Nomor rekening minimal 6 digit angka.");
                        return;
                      }
                      const newItem: BankAccountItem = {
                        id: `bank-${Date.now()}`,
                        bankName: newBankName,
                        accountNumber: newBankNumber.trim(),
                        accountHolder: newBankHolder.trim() || registeredAccountHolder,
                        isPrimary: false,
                      };
                      saveBankAccounts([...bankAccounts, newItem]);
                      setNewBankNumber("");
                      setNewBankHolder("");
                      setAddBankStep("saved");
                    }}
                    className="w-full py-3 rounded-xl bg-[#086358] hover:bg-[#064e45] text-white text-xs font-semibold cursor-pointer active:scale-[0.98] transition-all"
                  >
                    Lanjutkan
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODAL LOGOUT                                                              */}
        {/* ========================================================================= */}
        {showLogoutModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[290px] bg-white rounded-2xl p-5 text-center space-y-3.5 shadow-2xl">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-500 mx-auto flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-neutral-900">Keluar Akun Mitra?</h3>
                <p className="text-[10px] text-neutral-500 mt-1">
                  Anda harus login kembali untuk dapat menerima order layanan.
                </p>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-2 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-600"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLogout}
                  className="flex-1 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                >
                  Ya, Keluar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL SUKSES */}
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-2xl p-5 text-center space-y-2.5 shadow-2xl">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <Check className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="text-xs font-bold text-neutral-900">Berhasil!</h3>
              <p className="text-[10px] text-neutral-600 leading-relaxed">
                {successMessage}
              </p>
              <button
                type="button"
                onClick={() => setShowSuccessModal(false)}
                className="w-full py-2 bg-[#086358] text-white text-xs font-bold rounded-xl mt-2"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        {/* MODAL CONFIRM UPDATE PROFILE */}
        {showConfirmUpdateModal && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[280px] bg-white rounded-2xl p-5 text-center space-y-2.5 shadow-2xl">
              <h3 className="text-xs font-bold text-neutral-900">Simpan Perubahan?</h3>
              <p className="text-[10px] text-neutral-600">
                Data profile Anda akan diperbarui di sistem mitra Pijat.In.
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmUpdateModal(false)}
                  className="flex-1 py-2 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-600"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="flex-1 py-2 rounded-full bg-[#086358] text-white text-xs font-bold"
                >
                  Ya, Simpan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL FOTO PROFIL */}
        {showPhotoOptionsModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end justify-center p-0 animate-in fade-in duration-200">
            <div className="w-full bg-white rounded-t-3xl p-5 pb-8 space-y-3 shadow-2xl animate-in slide-in-from-bottom duration-300">
              <h3 className="text-xs font-bold text-neutral-800 text-center pb-2 border-b border-neutral-100">
                Pilih Foto Profile Mitra
              </h3>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-xl bg-teal-50 text-[#086358] text-xs font-bold flex items-center justify-center gap-2 hover:bg-teal-100 active:scale-95 transition-all cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Pilih dari Galeri / Kamera</span>
              </button>
              {user?.avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="w-full py-2.5 px-4 rounded-xl bg-red-50 text-red-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-red-100 active:scale-95 transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Hapus Foto Saat Ini</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPhotoOptionsModal(false)}
                className="w-full py-2 text-center text-xs text-neutral-400 font-semibold"
              >
                Batal
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default function ProfilTerapisPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0">
          <div className="w-full max-w-[400px] h-[844px] bg-white flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#086358]" />
          </div>
        </div>
      }
    >
      <ProfilTerapisContent />
    </Suspense>
  );
}
