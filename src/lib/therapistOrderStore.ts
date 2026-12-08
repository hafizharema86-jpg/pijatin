// Helper utilities untuk melacak status pesanan di sisi terapis (kolektif antar terapis)
// Sesuai konsep:
// 1. Pesanan menunggu -> Tampilkan
// 2. Pesanan belum diambil terapis -> Tampilkan
// 3. Pesanan sudah diambil terapis (termasuk terapis lain) -> Sembunyikan dari daftar pesanan yang tersedia jika semua slot sudah terisi
// 4. Pesanan dibatalkan -> Sembunyikan
// 5. Pesanan selesai -> Sembunyikan jika semua terapis selesai

export interface TherapistOrderMeta {
  takenByTherapist?: string | null;
  status?: "Menunggu" | "Diambil" | "Selesai" | "Dibatalkan";
  takenAt?: string;
  // Dukungan multi-terapis untuk pesanan yang membutuhkan 2 terapis
  therapist1?: string | null;
  therapist2?: string | null;
  statusTherapist1?: "Menunggu" | "Diambil" | "Selesai";
  statusTherapist2?: "Menunggu" | "Diambil" | "Selesai";
  totalTherapistsNeeded?: number; // 1 atau 2
}

// Mendapatkan gender terapis yang sedang aktif/login
export function getCurrentTherapistGender(fallbackUser?: { gender?: string; name?: string } | null): "Laki-Laki" | "Perempuan" {
  if (typeof window !== "undefined") {
    try {
      const storedUser = localStorage.getItem("pijatin_user");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        const g = parsed.gender || "";
        if (g.toLowerCase().includes("puan") || g.toLowerCase().includes("female")) {
          return "Perempuan";
        }
        if (g.toLowerCase().includes("laki") || g.toLowerCase().includes("male")) {
          return "Laki-Laki";
        }
      }
    } catch {
      // ignore
    }
  }

  if (fallbackUser?.gender) {
    const g = fallbackUser.gender.toLowerCase();
    if (g.includes("puan") || g.includes("female")) return "Perempuan";
    if (g.includes("laki") || g.includes("male")) return "Laki-Laki";
  }

  // Cek nama akun terapis default
  if (fallbackUser?.name) {
    const n = fallbackUser.name.toLowerCase();
    if (n.includes("mita") || n.includes("siti") || n.includes("rani") || n.includes("anisa")) {
      return "Perempuan";
    }
  }

  return "Laki-Laki";
}

const STORAGE_KEY = "pijatin_therapist_orders_meta";

export function getTherapistOrdersMeta(): Record<string, TherapistOrderMeta> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveTherapistOrderMeta(orderId: string, meta: Partial<TherapistOrderMeta>) {
  if (typeof window === "undefined") return;
  try {
    const current = getTherapistOrdersMeta();
    current[orderId] = {
      ...current[orderId],
      ...meta,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));

    // Sinkronkan ke pijatin_orders di localStorage agar status pesanan langsung terupdate di Customer
    try {
      const storedOrders = localStorage.getItem("pijatin_orders");
      if (storedOrders) {
        const parsedOrders = JSON.parse(storedOrders);
        if (Array.isArray(parsedOrders)) {
          let hasChange = false;
          const updated = parsedOrders.map((o: any) => {
            if (o.id === orderId) {
              hasChange = true;
              const mergedMeta = current[orderId];
              return {
                ...o,
                therapist: mergedMeta.therapist1 && mergedMeta.therapist2
                  ? `${mergedMeta.therapist1} & ${mergedMeta.therapist2}`
                  : mergedMeta.therapist1 || mergedMeta.therapist2 || mergedMeta.takenByTherapist || o.therapist,
                status: mergedMeta.status === "Selesai"
                  ? "Selesai"
                  : mergedMeta.status === "Dibatalkan"
                  ? "Dibatalkan"
                  : "Diproses",
              };
            }
            return o;
          });
          if (hasChange) {
            localStorage.setItem("pijatin_orders", JSON.stringify(updated));
            window.dispatchEvent(new Event("pijatin_order_status_updated"));
          }
        }
      }
    } catch {
      // ignore
    }
  } catch (e) {
    console.error("Gagal menyimpan metadata pesanan terapis:", e);
  }
}

// Menandai pesanan diambil oleh terapis tertentu (mendukung per-slot untuk pesanan 2 terapis)
export function markOrderTaken(orderId: string, therapistName: string, slotId?: string, totalSlots: number = 1) {
  const current = getTherapistOrdersMeta();
  const existing = current[orderId] || {};
  const isSlot2 = slotId === "item-2";
  const needs2 = (existing.totalTherapistsNeeded && existing.totalTherapistsNeeded >= 2) || totalSlots >= 2;

  let therapist1 = existing.therapist1 || null;
  let therapist2 = existing.therapist2 || null;
  let statusTherapist1 = existing.statusTherapist1 || (therapist1 ? "Diambil" : "Menunggu");
  let statusTherapist2 = existing.statusTherapist2 || (therapist2 ? "Diambil" : "Menunggu");

  if (needs2) {
    if (isSlot2) {
      therapist2 = therapistName;
      statusTherapist2 = "Diambil";
    } else if (!therapist1) {
      therapist1 = therapistName;
      statusTherapist1 = "Diambil";
    } else {
      therapist2 = therapistName;
      statusTherapist2 = "Diambil";
    }
  } else {
    therapist1 = therapistName;
    statusTherapist1 = "Diambil";
  }

  const allTaken = !needs2 || (Boolean(therapist1) && Boolean(therapist2));

  saveTherapistOrderMeta(orderId, {
    takenByTherapist: therapistName,
    therapist1,
    therapist2,
    statusTherapist1,
    statusTherapist2,
    totalTherapistsNeeded: needs2 ? 2 : 1,
    status: allTaken ? "Diambil" : "Menunggu",
    takenAt: new Date().toISOString(),
  });
}

// Menandai pesanan selesai (mendukung per-slot untuk pesanan 2 terapis)
export function markOrderCompleted(orderId: string, therapistName?: string, slotId?: string) {
  const current = getTherapistOrdersMeta();
  const existing = current[orderId] || {};

  const needs2 = existing.totalTherapistsNeeded === 2;

  if (needs2) {
    let s1 = existing.statusTherapist1 || "Diambil";
    let s2 = existing.statusTherapist2 || (existing.therapist2 ? "Diambil" : "Menunggu");

    const isSlot2 = slotId === "item-2" || (therapistName && existing.therapist2 === therapistName);
    const isSlot1 = slotId === "item-1" || (therapistName && existing.therapist1 === therapistName);

    if (isSlot2) {
      s2 = "Selesai";
    } else if (isSlot1) {
      s1 = "Selesai";
    } else {
      // Fallback jika tidak ditentukan slot: jika slot 1 belum selesai, selesaikan slot 1, selain itu slot 2
      if (s1 !== "Selesai") {
        s1 = "Selesai";
      } else {
        s2 = "Selesai";
      }
    }

    const allFinished = s1 === "Selesai" && s2 === "Selesai";

    saveTherapistOrderMeta(orderId, {
      statusTherapist1: s1,
      statusTherapist2: s2,
      status: allFinished ? "Selesai" : "Diambil",
      ...(therapistName ? { takenByTherapist: therapistName } : {}),
    });
  } else {
    // 1 Terapis
    saveTherapistOrderMeta(orderId, {
      status: "Selesai",
      statusTherapist1: "Selesai",
      ...(therapistName ? { takenByTherapist: therapistName } : {}),
    });
  }
}

// Menghitung statistik aktual terapis (total pesanan yang diambil/diselesaikan dan rating)
export function getTherapistStats(therapistName?: string): {
  totalPesanan: number;
  completedOrdersCount: number;
  rating: string;
} {
  const meta = getTherapistOrdersMeta();
  const list = Object.values(meta);

  // Filter pesanan yang pernah ditangani oleh terapis ini
  const myOrders = list.filter((item) => {
    if (!therapistName) return true;
    const nameLower = therapistName.trim().toLowerCase();
    const takenMatch = item.takenByTherapist?.trim().toLowerCase() === nameLower;
    const t1Match = item.therapist1?.trim().toLowerCase() === nameLower;
    const t2Match = item.therapist2?.trim().toLowerCase() === nameLower;
    return takenMatch || t1Match || t2Match;
  });

  const completed = myOrders.filter((item) => {
    if (!therapistName) return item.status === "Selesai";
    const nameLower = therapistName.trim().toLowerCase();
    if (item.therapist1?.trim().toLowerCase() === nameLower) {
      return item.statusTherapist1 === "Selesai";
    }
    if (item.therapist2?.trim().toLowerCase() === nameLower) {
      return item.statusTherapist2 === "Selesai";
    }
    return item.status === "Selesai";
  });
  const total = myOrders.length;

  // Jika belum ada pesanan sama sekali, rating default adalah rating sempurna (5.0)
  const rating = "5.0";

  return {
    totalPesanan: total,
    completedOrdersCount: completed.length,
    rating,
  };
}

// Menandai pesanan dibatalkan
export function markOrderCancelled(orderId: string) {
  saveTherapistOrderMeta(orderId, {
    status: "Dibatalkan",
    takenByTherapist: null,
  });
}

const INDONESIAN_MONTHS: Record<string, number> = {
  januari: 0,
  jan: 0,
  februari: 1,
  feb: 1,
  maret: 2,
  mar: 2,
  april: 3,
  apr: 3,
  mei: 4,
  may: 4,
  juni: 5,
  jun: 5,
  juli: 6,
  jul: 6,
  agustus: 7,
  agu: 7,
  aug: 7,
  september: 8,
  sep: 8,
  oktober: 9,
  okt: 9,
  oct: 9,
  november: 10,
  nov: 10,
  desember: 11,
  des: 11,
  dec: 11,
};

/**
 * Mengubah string tanggal pesanan (DD-MM-YYYY, YYYY-MM-DD, DD/MM/YYYY, atau "DD Bulan YYYY")
 * menjadi objek Date pada pukul 00:00 waktu lokal.
 */
export function parseOrderDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim().toLowerCase();
  if (!trimmed) return null;

  if (trimmed === "hari ini") {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  // YYYY-MM-DD atau YYYY/MM/DD
  const isoMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }

  // DD-MM-YYYY atau DD/MM/YYYY
  const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    return new Date(Number(dmyMatch[3]), Number(dmyMatch[2]) - 1, Number(dmyMatch[1]));
  }

  // DD NamaBulan YYYY (contoh: "25 November 2026")
  const textMatch = trimmed.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/);
  if (textMatch && INDONESIAN_MONTHS[textMatch[2]] !== undefined) {
    return new Date(
      Number(textMatch[3]),
      INDONESIAN_MONTHS[textMatch[2]],
      Number(textMatch[1])
    );
  }

  return null;
}

/**
 * Mengecek apakah tanggal pesanan sudah melewati hari ini (kadaluarsa).
 */
export function isOrderExpired(dateStr?: string): boolean {
  if (!dateStr) return false;
  const parsed = parseOrderDate(dateStr);
  if (parsed) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return parsed.getTime() < startOfToday.getTime();
  }
  return dateStr.includes("2023") || dateStr.includes("2024") || dateStr.includes("2025");
}

/**
 * Mengecek apakah jam mulai pesanan sudah terlewat sementara terapis belum lengkap ditemukan.
 */
export function getScheduleOverdueStatus(
  dateStr?: string,
  timeStr?: string,
  therapistMeta?: TherapistOrderMeta | null
): {
  isPastStartTime: boolean;
  minutesPast: number;
  isGracePeriod: boolean; // Lewat 1-59 menit
  isAutoCancelled: boolean; // Lewat >= 60 menit tanpa terapis
} {
  const result = { isPastStartTime: false, minutesPast: 0, isGracePeriod: false, isAutoCancelled: false };
  if (!dateStr || !timeStr) return result;
  if (therapistMeta?.status === "Selesai" || therapistMeta?.status === "Dibatalkan") return result;

  // Jika semua terapis yang dibutuhkan sudah didapatkan, tidak dianggap telat cari terapis
  const needs2 = therapistMeta?.totalTherapistsNeeded === 2;
  const allFound = needs2
    ? Boolean(therapistMeta?.therapist1 && therapistMeta?.therapist2)
    : Boolean(therapistMeta?.therapist1 || therapistMeta?.takenByTherapist);
  if (allFound) return result;

  const parsedDate = parseOrderDate(dateStr);
  if (!parsedDate) return result;

  const timeMatch = timeStr.match(/(\d{1,2})[.:](\d{2})/);
  if (!timeMatch) return result;

  const startDateTime = new Date(
    parsedDate.getFullYear(),
    parsedDate.getMonth(),
    parsedDate.getDate(),
    Number(timeMatch[1]),
    Number(timeMatch[2]),
    0
  );

  const now = new Date();
  const diffMs = now.getTime() - startDateTime.getTime();
  if (diffMs <= 0) return result;

  const minutesPast = Math.floor(diffMs / 60000);
  return {
    isPastStartTime: true,
    minutesPast,
    isGracePeriod: minutesPast > 0 && minutesPast < 60,
    isAutoCancelled: minutesPast >= 60,
  };
}

/**
 * Filter utama sesuai konsep:
 * - Menunggu -> Ya
 * - Belum diambil terapis -> Ya
 * - Kadaluarsa / Lewat tanggal -> Tidak
 * - Sudah diambil terapis lain (jika semua slot penuh) -> Tidak
 * - Dibatalkan -> Tidak
 * - Selesai (semua slot selesai) -> Tidak
 * - Gender terapis tidak cocok dengan preferensi klien -> Tidak
 */
export function isOrderAvailableForTherapist(
  order: {
    id: string;
    status?: string;
    therapist?: string;
    date?: string;
    customerName?: string;
    therapistGender?: "Laki-Laki" | "Perempuan" | string;
    items?: { qty?: number; therapistGender?: "Laki-Laki" | "Perempuan" | string }[];
  },
  currentTherapistName?: string,
  currentTherapistGender?: "Laki-Laki" | "Perempuan" | string
): boolean {
  // Cek metadata di storage terapis
  const meta = getTherapistOrdersMeta();
  const orderMeta = meta[order.id];

  // 1. Cek jika dibatalkan
  const effectiveStatus = (orderMeta?.status || order.status || "").toLowerCase();
  if (effectiveStatus.includes("batal") || effectiveStatus.includes("cancel")) {
    return false;
  }

  // Normalisasi gender terapis saat ini
  const myGender = currentTherapistGender
    ? currentTherapistGender.toLowerCase().includes("laki")
      ? "Laki-Laki"
      : currentTherapistGender.toLowerCase().includes("puan")
      ? "Perempuan"
      : undefined
    : undefined;

  // Cek apakah order ini membutuhkan 2 terapis (misal items qty >= 2 atau ada 2 item terpisah)
  const totalSlotsNeeded =
    orderMeta?.totalTherapistsNeeded ||
    (order.items && order.items.reduce((sum, it) => sum + (it.qty || 1), 0)) ||
    1;

  // Jika pesanan butuh 2 terapis
  if (totalSlotsNeeded >= 2) {
    const s1 = orderMeta?.statusTherapist1;
    const s2 = orderMeta?.statusTherapist2;
    const t1 = orderMeta?.therapist1;
    const t2 = orderMeta?.therapist2;

    // Jika kedua slot sudah selesai, sembunyikan
    if (s1 === "Selesai" && s2 === "Selesai") {
      return false;
    }

    // Jika terapis saat ini sudah mengambil salah satu slot, jangan tampilkan di daftar antrean ambil baru
    if (currentTherapistName) {
      const curLower = currentTherapistName.trim().toLowerCase();
      if (t1 && t1.trim().toLowerCase() === curLower) return false;
      if (t2 && t2.trim().toLowerCase() === curLower) return false;
    }

    // Cek ketersediaan slot yang belum diambil
    const slot1Available = !t1;
    const slot2Available = !t2;

    if (!slot1Available && !slot2Available) {
      return false; // Kedua slot sudah diambil
    }

    // Validasi kecocokan gender terapis dengan slot yang tersedia
    if (myGender && order.items && order.items.length > 0) {
      // Cari apakah ada minimal 1 slot yang available DAN gendernya cocok
      const cards = mapOrderToTherapistCards(order as any);
      const hasMatchingAvailableSlot = cards.some((c) => {
        if (c.isSlotTaken || c.isSlotCompleted) return false;
        const requiredGender = c.gender === "male" ? "Laki-Laki" : "Perempuan";
        return requiredGender === myGender;
      });

      if (!hasMatchingAvailableSlot) {
        // Tidak ada slot kosong yang cocok dengan gender terapis saat ini
        return false;
      }
    }
  } else {
    // 1 terapis saja
    if (effectiveStatus.includes("selesai") || effectiveStatus.includes("completed")) {
      return false;
    }
    if (orderMeta?.status === "Diambil" || orderMeta?.takenByTherapist) {
      return false;
    }

    // Validasi kecocokan gender terapis tunggal
    if (myGender) {
      const requestedGender =
        (order.items && order.items[0]?.therapistGender) ||
        order.therapistGender;
      if (requestedGender) {
        const reqClean = requestedGender.toLowerCase().includes("laki")
          ? "Laki-Laki"
          : requestedGender.toLowerCase().includes("puan")
          ? "Perempuan"
          : null;
        if (reqClean && reqClean !== myGender) {
          return false; // Gender tidak cocok
        }
      }
    }
  }

  // 1.5 Cek tanggal kadaluarsa (tanggal sebelum hari ini tidak ditampilkan)
  if (isOrderExpired(order.date)) {
    return false;
  }

  // Sembunyikan pesanan sampel demo bawaan (A7X1999, KT10996, NU99821, demo-*)
  if (
    order.id.startsWith("A7X1999") ||
    order.id.startsWith("KT10996") ||
    order.id.startsWith("NU99821") ||
    order.id.startsWith("demo-")
  ) {
    return false;
  }

  // Sembunyikan nama dummy bawaan lama
  const cName = (order.customerName || "").trim().toLowerCase();
  if (cName.includes("azen wahyu") || cName.includes("matt shadow")) {
    return false;
  }

  // 3. Cek properti bawaan order jika ada nama terapis yang terisi (bukan default)
  const assignedTherapist = order.therapist?.trim().toLowerCase();
  if (
    assignedTherapist &&
    assignedTherapist !== "belum ditentukan" &&
    assignedTherapist !== "menunggu terapis" &&
    assignedTherapist !== "-" &&
    !assignedTherapist.includes("terapis mita") && // default placeholder lama
    !assignedTherapist.includes("terapis budi") // default placeholder lama
  ) {
    if (totalSlotsNeeded < 2 && orderMeta?.takenByTherapist) {
      return false;
    }
  }

  // Pesanan menunggu dan belum diambil semua slot serta cocok gender -> Tampilkan
  return true;
}

// Mendapatkan riwayat pesanan yang pernah diambil atau ditangani oleh terapis tertentu
export function getTherapistOrderHistory(therapistName?: string): {
  id: string;
  meta: TherapistOrderMeta;
}[] {
  const meta = getTherapistOrdersMeta();
  const entries = Object.entries(meta);
  
  return entries
    .filter(([_, data]) => {
      if (!therapistName) return true;
      const curLower = therapistName.trim().toLowerCase();
      const takenMatch = data.takenByTherapist?.trim().toLowerCase() === curLower;
      const t1Match = data.therapist1?.trim().toLowerCase() === curLower;
      const t2Match = data.therapist2?.trim().toLowerCase() === curLower;
      return takenMatch || t1Match || t2Match;
    })
    .map(([id, data]) => ({ id, meta: data }));
}

export interface TherapistOrderCardDetail {
  id: string;
  customerName: string;
  orderId: string;
  status: string;
  statusBadge: string;
  gender: "male" | "female";
  serviceTitle: string;
  serviceDuration: string;
  servicePrice: string;
  addons: { name: string; duration: string; price: string }[];
  executionDate: string;
  executionTime: string;
  totalMinutes: number;
  totalDuration: string;
  totalPriceNum: number;
  totalPrice: string;
  waktuPesanan: string;
  waktuPelaksanaan: string;
  metodePembayaran: string;
  namaBank: string;
  alamat: string;
  isSlotTaken?: boolean;
  isSlotCompleted?: boolean;
  assignedTherapistName?: string;
}

function formatRupiahCompact(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
}

/**
 * Memetakan objek OrderItem menjadi daftar rincian kartu layanan untuk sisi terapis.
 */
export function mapOrderToTherapistCards(order: {
  id: string;
  customerName?: string;
  customerEmail?: string;
  title?: string;
  therapistGender?: "Laki-Laki" | "Perempuan";
  date?: string;
  time?: string;
  status?: string;
  price?: number;
  address?: string;
  paymentMethod?: string;
  items?: {
    serviceId?: string;
    title: string;
    qty: number;
    price: number;
    basePrice?: number;
    addonsPrice?: number;
    duration?: string;
    durationMinutes?: number;
    addons?: string[];
    addonsDurationMinutes?: number;
    therapistGender?: "Laki-Laki" | "Perempuan";
  }[];
}): TherapistOrderCardDetail[] {
  const customerName =
    order.customerName ||
    (order.customerEmail ? order.customerEmail.split("@")[0] : undefined) ||
    "Klien Pijat.In";

  const paymentMethod = order.paymentMethod || "BCA Virtual Account";
  const pmLower = paymentMethod.toLowerCase();
  const metodePembayaran =
    pmLower.includes("tunai") || pmLower.includes("cash")
      ? "Tunai"
      : pmLower.includes("qris") || pmLower.includes("shopee") || pmLower.includes("dana") || pmLower.includes("gopay") || pmLower.includes("ovo")
      ? "E-Wallet"
      : "Transfer";

  const executionDate = order.date || "Hari Ini";
  const executionTime = order.time || "09.00 - Selesai";
  const statusLabel = order.status === "Diproses" ? "Menunggu..." : order.status || "Menunggu...";
  const statusBadge = order.status === "Diproses" ? "Diproseskan" : order.status || "Diproseskan";
  const alamat = order.address || "Alamat belum tersedia";

  const rawItems =
    order.items && order.items.length > 0
      ? order.items
      : [
          {
            title: order.title || "Layanan Pijat",
            qty: 1,
            price: order.price || 0,
            basePrice: order.price || 0,
            addonsPrice: 0,
            duration: "60 Menit",
            durationMinutes: 60,
            addons: [],
            addonsDurationMinutes: 0,
            therapistGender: order.therapistGender,
          },
        ];

  // Pecah item jika kuantitasnya 2 atau ada beberapa item dalam order
  const expandedItems: Array<{
    item: (typeof rawItems)[0];
    subIdx: number;
    totalSlots: number;
  }> = [];

  const calculatedTotalSlots = rawItems.reduce((acc, it) => acc + (it.qty || 1), 0);
  let currentSlotNumber = 1;

  rawItems.forEach((it) => {
    const qty = it.qty || 1;
    for (let q = 1; q <= qty; q++) {
      expandedItems.push({
        item: it,
        subIdx: calculatedTotalSlots > 1 ? currentSlotNumber : 1,
        totalSlots: calculatedTotalSlots,
      });
      currentSlotNumber++;
    }
  });

  return expandedItems.map(({ item, subIdx, totalSlots }, idx) => {
    const baseMinutes = item.durationMinutes || parseInt(item.duration || "60", 10) || 60;
    const serviceDuration = item.duration || `${baseMinutes} Menit`;

    const flatAddonNames = (item.addons || [])
      .flatMap((a) => a.split(","))
      .map((a) => a.trim())
      .filter(Boolean);

    const addonsTotalPrice = item.addonsPrice ?? 0;
    const perAddonPrice =
      flatAddonNames.length > 0
        ? addonsTotalPrice > 0
          ? Math.round(addonsTotalPrice / flatAddonNames.length)
          : 10000
        : 0;
    const addonsTotalMinutes = item.addonsDurationMinutes ?? flatAddonNames.length * 10;
    const perAddonMinutes =
      flatAddonNames.length > 0
        ? Math.max(10, Math.round(addonsTotalMinutes / flatAddonNames.length))
        : 10;

    const addons = flatAddonNames.map((name) => ({
      name,
      duration: `${perAddonMinutes} Menit`,
      price: formatRupiahCompact(perAddonPrice),
    }));

    const basePriceNum =
      item.basePrice !== undefined
        ? item.basePrice
        : Math.max(0, item.price - (addonsTotalPrice || 0));
    // Line total per terapis adalah tarif untuk 1 orang layanan terapis
    const lineTotalNum = item.basePrice !== undefined ? (item.basePrice + addonsTotalPrice) : item.price;
    const totalMinutes = baseMinutes + addonsTotalMinutes;

    const slotLabel = totalSlots > 1 ? ` (Slot Terapis ${subIdx}/${totalSlots})` : "";
    const slotKey = `item-${subIdx}`;

    // Cek apakah slot ini sudah diambil atau selesai berdasarkan metadata
    const meta = getTherapistOrdersMeta();
    const orderMeta = meta[order.id];
    let slotStatusLabel = statusLabel;
    let isSlotTaken = false;
    let isSlotCompleted = false;
    let assignedTherapistName = "";

    if (totalSlots > 1 && orderMeta) {
      if (subIdx === 1) {
        if (orderMeta.statusTherapist1 === "Selesai") {
          slotStatusLabel = "Selesai";
          isSlotCompleted = true;
        } else if (orderMeta.therapist1) {
          slotStatusLabel = "Diambil";
          isSlotTaken = true;
          assignedTherapistName = orderMeta.therapist1;
        }
      } else if (subIdx === 2) {
        if (orderMeta.statusTherapist2 === "Selesai") {
          slotStatusLabel = "Selesai";
          isSlotCompleted = true;
        } else if (orderMeta.therapist2) {
          slotStatusLabel = "Diambil";
          isSlotTaken = true;
          assignedTherapistName = orderMeta.therapist2;
        }
      }
    }

    const rawGender = item.therapistGender || order.therapistGender || "Perempuan";
    const isMale = rawGender.toLowerCase().includes("laki");

    return {
      id: slotKey,
      customerName: `${customerName}${slotLabel}`,
      orderId: order.id,
      status: slotStatusLabel,
      statusBadge: isSlotCompleted ? "Selesai" : isSlotTaken ? "Diambil" : statusBadge,
      gender: isMale ? "male" : "female",
      serviceTitle: `${item.title}${slotLabel}`,
      serviceDuration,
      servicePrice: formatRupiahCompact(basePriceNum),
      addons,
      executionDate,
      executionTime,
      totalMinutes,
      totalDuration: `${totalMinutes} Menit`,
      totalPriceNum: lineTotalNum,
      totalPrice: formatRupiahCompact(lineTotalNum),
      waktuPesanan: executionDate,
      waktuPelaksanaan: executionDate,
      metodePembayaran,
      namaBank: paymentMethod,
      alamat,
      isSlotTaken,
      isSlotCompleted,
      assignedTherapistName,
    };
  });
}

