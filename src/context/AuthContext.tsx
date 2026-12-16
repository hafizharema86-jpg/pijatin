"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface AddressItem {
  id: string;
  label: string; // e.g. "Alamat (Utama)", "Alamat 2"
  isPrimary: boolean;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  detail: string; // detail alamat / jalan / nomor rumah
  latitude?: number;
  longitude?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  nik: string;
  gender: string;
  email: string;
  phone: string;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  avatarUrl?: string;
  role?: "customer" | "terapis" | "therapist";
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountHolder?: string;
}

export interface RegisteredAccount {
  email: string;
  password: string;
  name: string;
  role?: "customer" | "terapis";
  phone?: string;
  nik?: string;
  gender?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountHolder?: string;
}

const INITIAL_ADDRESSES: AddressItem[] = [];

// Akun default yang terdaftar di sistem
const INITIAL_ACCOUNTS: RegisteredAccount[] = [
  {
    email: "mshadows@gmail.com",
    password: "password123",
    name: "Matt Shadows",
    role: "customer",
    phone: "081234567890",
    nik: "3107198131071981",
    gender: "Laki-Laki",
  },
  {
    email: "hafizhlucky86@gmail.com",
    password: "password123",
    name: "Lucky Hafizh",
    role: "customer",
    phone: "081234567899",
    nik: "3107198131071982",
    gender: "Laki-Laki",
  },
  {
    email: "antares@pijat.in",
    password: "password123",
    name: "Antares Bima Kusuma",
    role: "terapis",
    phone: "081298765432",
    nik: "3107198131079999",
    gender: "Laki-Laki",
    bankName: "BCA",
    bankAccountNumber: "8270192831",
    bankAccountHolder: "Antares Bima Kusuma",
  },
];

const DEFAULT_PROFILE: UserProfile = {
  id: "AV05798",
  name: "Matt Shadows",
  nik: "3107198131071981",
  gender: "Laki-Laki",
  email: "mshadows@gmail.com",
  phone: "081234567890",
  provinsi: "Daerah Istimewa Yogyakarta",
  kabupaten: "Bantul",
  kecamatan: "Banguntapan",
};

interface AuthContextType {
  isLoggedIn: boolean;
  user: UserProfile;
  accounts: RegisteredAccount[];
  addresses: AddressItem[];
  login: (email: string, password?: string, isGoogleLogin?: boolean, expectedRole?: "customer" | "terapis") => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  registerAccount: (acc: RegisteredAccount) => boolean;
  resetAccountPassword: (email: string, newPass: string) => boolean;
  updateUser: (data: Partial<UserProfile>) => void;
  addAddress: (address: Omit<AddressItem, "id">) => void;
  updateAddress: (id: string, address: Partial<AddressItem>) => void;
  deleteAddress: (id: string) => void;
  setPrimaryAddress: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Awal: belum login
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [user, setUser] = useState<UserProfile>(DEFAULT_PROFILE);
  const [accounts, setAccounts] = useState<RegisteredAccount[]>(INITIAL_ACCOUNTS);
  const [addresses, setAddresses] = useState<AddressItem[]>(INITIAL_ADDRESSES);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedLogin = localStorage.getItem("pijatin_isLoggedIn");
      if (storedLogin === "true") {
        setIsLoggedIn(true);
      }
      const storedUser = localStorage.getItem("pijatin_user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          // ignore
        }
      }
      const storedAccounts = localStorage.getItem("pijatin_registered_accounts");
      if (storedAccounts) {
        try {
          setAccounts(JSON.parse(storedAccounts));
        } catch {
          // ignore
        }
      }
      const storedUserObj = storedUser ? JSON.parse(storedUser) : null;
      const addrKey = storedUserObj?.email
        ? `pijatin_addresses_${storedUserObj.email.toLowerCase()}`
        : "pijatin_addresses";
      const storedAddresses = localStorage.getItem(addrKey);
      if (storedAddresses) {
        try {
          setAddresses(JSON.parse(storedAddresses));
        } catch {
          setAddresses([]);
        }
      } else {
        setAddresses([]);
      }
    }
  }, []);

  // Muat ulang alamat sesuai akun yang sedang login
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isLoggedIn || !user?.email) {
      setAddresses([]);
      return;
    }
    const addrKey = `pijatin_addresses_${user.email.toLowerCase()}`;
    const storedAddresses = localStorage.getItem(addrKey);
    if (storedAddresses) {
      try {
        setAddresses(JSON.parse(storedAddresses));
      } catch {
        setAddresses([]);
      }
    } else {
      setAddresses([]);
    }
  }, [isLoggedIn, user?.email]);

  const saveAddresses = (newAddresses: AddressItem[]) => {
    setAddresses(newAddresses);
    if (typeof window !== "undefined") {
      const addrKey = user?.email ? `pijatin_addresses_${user.email.toLowerCase()}` : "pijatin_addresses";
      localStorage.setItem(addrKey, JSON.stringify(newAddresses));
      localStorage.setItem("pijatin_addresses", JSON.stringify(newAddresses));
    }
  };

  const addAddress = (addr: Omit<AddressItem, "id">) => {
    const newId = `addr-${Date.now()}`;
    let updated: AddressItem[];
    if (addr.isPrimary || addresses.length === 0) {
      updated = [
        ...addresses.map((a) => ({ ...a, isPrimary: false })),
        { ...addr, id: newId, isPrimary: true },
      ];
    } else {
      updated = [...addresses, { ...addr, id: newId }];
    }
    saveAddresses(updated);
  };

  const updateAddress = (id: string, updatedFields: Partial<AddressItem>) => {
    const updated = addresses.map((a) => {
      if (a.id === id) {
        return { ...a, ...updatedFields };
      }
      if (updatedFields.isPrimary) {
        return { ...a, isPrimary: false };
      }
      return a;
    });
    saveAddresses(updated);
  };

  const deleteAddress = (id: string) => {
    const filtered = addresses.filter((a) => a.id !== id);
    if (filtered.length > 0 && !filtered.some((a) => a.isPrimary)) {
      filtered[0].isPrimary = true;
    }
    saveAddresses(filtered);
  };

  const setPrimaryAddress = (id: string) => {
    const updated = addresses.map((a) => ({
      ...a,
      isPrimary: a.id === id,
    }));
    saveAddresses(updated);
  };

  const saveAccounts = (newAccounts: RegisteredAccount[]) => {
    setAccounts(newAccounts);
    if (typeof window !== "undefined") {
      localStorage.setItem("pijatin_registered_accounts", JSON.stringify(newAccounts));
    }
  };

  const registerAccount = (acc: RegisteredAccount) => {
    const exists = accounts.find((a) => a.email.toLowerCase() === acc.email.toLowerCase());
    if (exists) {
      return false;
    }
    const updated = [...accounts, acc];
    saveAccounts(updated);
    return true;
  };

  const resetAccountPassword = (email: string, newPass: string) => {
    const updated = accounts.map((acc) => {
      if (acc.email.toLowerCase() === email.toLowerCase()) {
        return { ...acc, password: newPass };
      }
      return acc;
    });
    saveAccounts(updated);
    return true;
  };

  // Validasi login
  const login = async (
    email: string,
    password?: string,
    isGoogleLogin: boolean = false,
    expectedRole?: "customer" | "terapis"
  ): Promise<{ success: boolean; message?: string }> => {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Cek akun bawaan (Default Seed Accounts) langsung terlebih dahulu
    const matchedAccount = accounts.find((a) => a.email.toLowerCase() === cleanEmail) ||
      INITIAL_ACCOUNTS.find((a) => a.email.toLowerCase() === cleanEmail);

    if (matchedAccount && password) {
      const cleanInputPassword = password.trim();
      if (matchedAccount.password === cleanInputPassword) {
        const accountRole = matchedAccount.role || "customer";
        if (expectedRole && accountRole !== expectedRole) {
          return {
            success: false,
            message:
              accountRole === "terapis"
                ? "Akun ini terdaftar sebagai Terapis! Silakan login melalui halaman Terapis."
                : "Akun ini terdaftar sebagai Customer! Silakan login melalui halaman Customer.",
          };
        }

        setIsLoggedIn(true);
        if (typeof window !== "undefined") {
          localStorage.setItem("pijatin_isLoggedIn", "true");
        }
        const updatedUser: UserProfile = {
          ...user,
          email: matchedAccount.email,
          name: matchedAccount.name,
          role: accountRole,
          phone: matchedAccount.phone || user.phone,
          nik: matchedAccount.nik || user.nik,
          gender: matchedAccount.gender || user.gender,
          bankName: matchedAccount.bankName,
          bankAccountNumber: matchedAccount.bankAccountNumber,
          bankAccountHolder: matchedAccount.bankAccountHolder || matchedAccount.name,
          avatarUrl: undefined,
        };
        setUser(updatedUser);
        if (typeof window !== "undefined") {
          localStorage.setItem("pijatin_user", JSON.stringify(updatedUser));
        }
        return { success: true };
      } else {
        return { 
          success: false, 
          message: "Kata sandi salah. Silakan periksa kembali kata sandi Anda." 
        };
      }
    }

    // 2. Coba login ke API Backend (MySQL Laragon) jika tidak ada di akun default
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const json = await res.json();

      if (json.success && json.data) {
        const accountRole = (json.data.role === "therapist" ? "terapis" : json.data.role) || "customer";
        if (expectedRole && accountRole !== expectedRole) {
          return {
            success: false,
            message:
              accountRole === "terapis"
                ? "Akun ini terdaftar sebagai Terapis! Silakan login melalui halaman Terapis."
                : "Akun ini terdaftar sebagai Customer! Silakan login melalui halaman Customer.",
          };
        }

        setIsLoggedIn(true);
        if (typeof window !== "undefined") {
          localStorage.setItem("pijatin_isLoggedIn", "true");
        }
        const updatedUser: UserProfile = {
          ...user,
          id: json.data.id || user.id,
          email: json.data.email || cleanEmail,
          name: json.data.name || cleanEmail.split("@")[0],
          role: accountRole,
          phone: json.data.phone || user.phone,
          nik: json.data.nik || user.nik,
          gender: json.data.gender || user.gender,
          bankName: json.data.bankName || user.bankName,
          bankAccountNumber: json.data.bankAccountNumber || user.bankAccountNumber,
          bankAccountHolder: json.data.bankAccountHolder || json.data.name,
          avatarUrl: json.data.avatarUrl || undefined,
        };
        setUser(updatedUser);
        if (typeof window !== "undefined") {
          localStorage.setItem("pijatin_user", JSON.stringify(updatedUser));
        }
        return { success: true };
      }
    } catch (e) {
      console.warn("Backend login fetch error, fallback to local storage:", e);
    }

    // 2. Jika lewat tombol Google Picker (Single Sign-On Google)
    if (isGoogleLogin) {
      setIsLoggedIn(true);
      if (typeof window !== "undefined") {
        localStorage.setItem("pijatin_isLoggedIn", "true");
      }
      const matched = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
      const updatedUser: UserProfile = {
        ...user,
        email: cleanEmail,
        name: matched?.name || (cleanEmail.includes("mshadow") ? "Matt Shadows" : cleanEmail.split("@")[0]),
        phone: matched?.phone || user.phone,
        nik: matched?.nik || user.nik,
        gender: matched?.gender || user.gender,
      };
      setUser(updatedUser);
      if (typeof window !== "undefined") {
        localStorage.setItem("pijatin_user", JSON.stringify(updatedUser));
      }
      return { success: true };
    }

    // 3. Fallback jika login manual via Form Email & Kata Sandi (LocalStorage)
    const localMatched = accounts.find((a) => a.email.toLowerCase() === cleanEmail);

    if (!localMatched) {
      return { 
        success: false, 
        message: "Email belum terdaftar. Silakan daftar akun baru terlebih dahulu." 
      };
    }

    if (localMatched.password !== password) {
      return { 
        success: false, 
        message: "Kata sandi salah. Silakan periksa kembali kata sandi Anda." 
      };
    }

    // Berhasil Login via local
    setIsLoggedIn(true);
    if (typeof window !== "undefined") {
      localStorage.setItem("pijatin_isLoggedIn", "true");
    }

    const updatedUser: UserProfile = {
      ...user,
      email: localMatched.email,
      name: localMatched.name,
      phone: localMatched.phone || user.phone,
      nik: localMatched.nik || user.nik,
      gender: localMatched.gender || user.gender,
    };
    setUser(updatedUser);
    if (typeof window !== "undefined") {
      localStorage.setItem("pijatin_user", JSON.stringify(updatedUser));
    }

    return { success: true };
  };

  const logout = () => {
    setIsLoggedIn(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("pijatin_isLoggedIn", "false");
    }
  };

  const updateUser = (data: Partial<UserProfile>) => {
    const oldEmail = user.email;
    setUser((prev) => {
      const updated = { ...prev, ...data };
      if (typeof window !== "undefined") {
        localStorage.setItem("pijatin_user", JSON.stringify(updated));
      }
      return updated;
    });

    // Sinkronkan perubahan email/nama/telepon ke daftar akun terdaftar agar bisa dipakai login
    if (data.email || data.name || data.phone) {
      const updatedAccounts = accounts.map((acc) => {
        if (acc.email.toLowerCase() === oldEmail.toLowerCase()) {
          return {
            ...acc,
            ...(data.email ? { email: data.email.trim().toLowerCase() } : {}),
            ...(data.name ? { name: data.name } : {}),
            ...(data.phone ? { phone: data.phone } : {}),
          };
        }
        return acc;
      });
      saveAccounts(updatedAccounts);
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        isLoggedIn, 
        user, 
        accounts, 
        addresses,
        login, 
        logout, 
        registerAccount, 
        resetAccountPassword, 
        updateUser,
        addAddress,
        updateAddress,
        deleteAddress,
        setPrimaryAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
