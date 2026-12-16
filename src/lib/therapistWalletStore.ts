// Store dompet / penghasilan terapis
// Otomatis bertambah saat layanan selesai, dan dapat ditarik (withdraw) ke rekening pribadi
import { getTherapistOrdersMeta } from "./therapistOrderStore";

const WALLET_KEY = "pijatin_therapist_wallet";

export interface WalletTransaction {
  id: string;
  orderId?: string;
  therapistName?: string;
  type: "income" | "withdraw";
  title: string;
  amount: number;
  date: string;
  status: "Berhasil" | "Diproses";
}

export interface TherapistWallet {
  balance: number; // Saldo yang bisa ditarik
  totalEarnings: number; // Total penghasilan kotor
  transactions: WalletTransaction[];
}

const DEFAULT_WALLET: TherapistWallet = {
  balance: 0,
  totalEarnings: 0,
  transactions: [],
};

export function getTherapistWallet(therapistName?: string): TherapistWallet {
  if (typeof window === "undefined") return DEFAULT_WALLET;
  try {
    const raw = localStorage.getItem(WALLET_KEY);
    let wallet: TherapistWallet = raw ? JSON.parse(raw) : DEFAULT_WALLET;

    // SINKRONISASI OTOMATIS:
    // Cek pesanan selesai yang HANYA diambil oleh terapis yang sedang login
    const ordersMeta = getTherapistOrdersMeta();
    let hasChanges = false;

    // Baca pesanan aktual dari localStorage pijatin_orders untuk pencocokan harga riil
    let storedOrdersList: any[] = [];
    try {
      const rawOrders = localStorage.getItem("pijatin_orders");
      if (rawOrders) storedOrdersList = JSON.parse(rawOrders);
    } catch {
      // ignore
    }

    // Filter transaksi agar hanya mencakup pesanan milik terapis ini
    let recomputedBalance = 0;
    let recomputedTotal = 0;

    const normalizedCurrentName = therapistName?.trim().toLowerCase();

    // 1. Bersihkan transaksi yang bukan milik terapis ini jika nama terapis spesifik diberikan
    const filteredTransactions = wallet.transactions.filter((tx) => {
      if (!normalizedCurrentName) return true;
      if (!tx.orderId) {
        // Untuk transaksi withdraw, hanya hitung jika milik terapis ini (atau belum bertag)
        if (tx.therapistName) {
          return tx.therapistName.trim().toLowerCase() === normalizedCurrentName;
        }
        return false;
      }
      const meta = ordersMeta[tx.orderId];
      if (!meta) return false;
      const takenBy = (meta.takenByTherapist || "").trim().toLowerCase();
      const t1 = (meta.therapist1 || "").trim().toLowerCase();
      const t2 = (meta.therapist2 || "").trim().toLowerCase();
      return takenBy === normalizedCurrentName || t1 === normalizedCurrentName || t2 === normalizedCurrentName;
    });

    const updatedTransactions = filteredTransactions.map((tx) => {
      if (tx.type === "income" && tx.orderId) {
        const found = storedOrdersList.find((o) => o.id === tx.orderId);
        const meta = ordersMeta[tx.orderId];
        const isMulti = meta && (meta.totalTherapistsNeeded === 2 || (meta.therapist1 && meta.therapist2));
        if (found && typeof found.price === "number" && found.price > 0) {
          const shareAmount = isMulti ? Math.round(found.price / 2) : found.price;
          if (tx.amount !== shareAmount) {
            hasChanges = true;
            return {
              ...tx,
              amount: shareAmount,
              title: found.title ? `Bagi Hasil ${found.title}` : tx.title,
            };
          }
        }
      }
      return tx;
    });

    // 2. Tambahkan pesanan selesai baru milik terapis ini
    const currentTxOrderIds = new Set(updatedTransactions.map((t) => t.orderId).filter(Boolean));

    Object.entries(ordersMeta).forEach(([orderId, data]) => {
      if (data.status === "Selesai" && !currentTxOrderIds.has(orderId)) {
        // Hanya tambahkan jika pesanan diselesaikan oleh terapis yang sedang login
        const takenBy = (data.takenByTherapist || "").trim().toLowerCase();
        const t1 = (data.therapist1 || "").trim().toLowerCase();
        const t2 = (data.therapist2 || "").trim().toLowerCase();
        if (normalizedCurrentName && takenBy !== normalizedCurrentName && t1 !== normalizedCurrentName && t2 !== normalizedCurrentName) {
          return;
        }

        const found = storedOrdersList.find((o) => o.id === orderId);
        const rawAmount = found && typeof found.price === "number" && found.price > 0 ? found.price : 100000;
        const isMulti = data.totalTherapistsNeeded === 2 || (data.therapist1 && data.therapist2);
        const earningAmount = isMulti ? Math.round(rawAmount / 2) : rawAmount;
        const serviceTitle = found?.title ? `Bagi Hasil ${found.title}` : "Bagi Hasil Layanan Selesai";

        const newTx: WalletTransaction = {
          id: `tx-${orderId}`,
          orderId,
          type: "income",
          title: serviceTitle,
          amount: earningAmount,
          date: data.takenAt
            ? new Date(data.takenAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : new Date().toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }),
          status: "Berhasil",
        };

        updatedTransactions.unshift(newTx);
        hasChanges = true;
      }
    });

    // 3. Rekalkulasi total saldo dan penghasilan bersih berdasarkan transaksi
    updatedTransactions.forEach((tx) => {
      if (tx.type === "income") {
        recomputedBalance += tx.amount;
        recomputedTotal += tx.amount;
      } else if (tx.type === "withdraw") {
        recomputedBalance += tx.amount; // tx.amount bernilai negatif saat withdraw
      }
    });

    wallet = {
      balance: Math.max(0, recomputedBalance),
      totalEarnings: Math.max(0, recomputedTotal),
      transactions: updatedTransactions,
    };

    if (hasChanges) {
      localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
    }

    return wallet;
  } catch {
    return DEFAULT_WALLET;
  }
}

export function saveTherapistWallet(wallet: TherapistWallet) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
    window.dispatchEvent(new Event("pijatin_wallet_updated"));
  } catch (e) {
    console.error("Gagal simpan wallet terapis:", e);
  }
}

// Tambah penghasilan saat pesanan layanan selesai
export function addOrderEarningsToWallet(orderId: string, serviceTitle: string, amount: number) {
  const current = getTherapistWallet();
  // Cegah duplikasi transaksi untuk order yang sama
  const exists = current.transactions.some((t) => t.orderId === orderId);
  if (exists) return;

  const newTx: WalletTransaction = {
    id: `tx-${Date.now()}`,
    orderId,
    type: "income",
    title: `Bagi Hasil ${serviceTitle}`,
    amount,
    date: new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    status: "Berhasil",
  };

  const updated: TherapistWallet = {
    balance: current.balance + amount,
    totalEarnings: current.totalEarnings + amount,
    transactions: [newTx, ...current.transactions],
  };

  saveTherapistWallet(updated);
}

// Tarik dana ke rekening bank
export function withdrawWallet(amount: number, bankName: string, accountNumber: string, therapistName?: string): boolean {
  const current = getTherapistWallet(therapistName);
  if (current.balance < amount) return false;

  const newTx: WalletTransaction = {
    id: `wd-${Date.now()}`,
    therapistName,
    type: "withdraw",
    title: `Penarikan ke ${bankName} (${accountNumber})`,
    amount: -amount,
    date: new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    status: "Berhasil",
  };

  const updated: TherapistWallet = {
    balance: current.balance - amount,
    totalEarnings: current.totalEarnings,
    transactions: [newTx, ...current.transactions],
  };

  saveTherapistWallet(updated);
  return true;
}

export function formatRupiah(num: number): string {
  return "Rp" + num.toLocaleString("id-ID");
}
