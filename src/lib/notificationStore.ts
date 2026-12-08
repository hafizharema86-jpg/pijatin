// Store dan helper untuk mengelola notifikasi pelanggan dan mitra terapis
// Otomatis tersinkronisasi dua arah untuk:
// 1. Pembayaran Berhasil (Customer & Terapis)
// 2. Terapis Mengambil Pesanan / Menuju Lokasi (Customer & Terapis)
// 3. Terapis Tiba di Lokasi Klien (Customer & Terapis)
// 4. Layanan Selesai & Pembagian Saldo (Customer & Terapis)

export interface AppNotification {
  id: string;
  orderId: string;
  title: string;
  message: string;
  timestamp: string;
  type: "pesanan_baru" | "verifikasi" | "jadwal" | "terapis_menuju" | "terapis_tiba" | "selesai" | "pembayaran";
  target?: "customer" | "therapist" | "both";
  isRead?: boolean;
}

const CUSTOMER_DISMISSED_KEY = "pijatin_customer_dismissed_notifs";
const THERAPIST_DISMISSED_KEY = "pijatin_therapist_dismissed_notifs";
const NOTIFICATION_EVENTS_KEY = "pijatin_dynamic_notif_events";

export function getCustomNotificationEvents(): AppNotification[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(NOTIFICATION_EVENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function pushNotificationEvent(event: Omit<AppNotification, "id" | "timestamp"> & { timestamp?: string; id?: string }) {
  if (typeof window === "undefined") return;
  try {
    const events = getCustomNotificationEvents();
    const id = event.id || `notif-event-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date();
    const timeFormatted = `${String(now.getHours()).padStart(2, "0")}.${String(now.getMinutes()).padStart(2, "0")} WIB, Hari ini`;
    
    // Cegah duplikasi event notifikasi dengan mengecek ID jika disediakan, atau kombinasi unik orderId + title + target
    const exists = events.some((e) => {
      if (event.id && e.id === event.id) return true;
      return e.orderId === event.orderId && e.title === event.title && e.target === event.target;
    });
    if (!exists) {
      const newEvent: AppNotification = {
        ...event,
        id,
        timestamp: event.timestamp || timeFormatted,
      };
      events.unshift(newEvent);
      localStorage.setItem(NOTIFICATION_EVENTS_KEY, JSON.stringify(events));
      
      // Dispatch event agar halaman customer & terapis langsung merespons
      window.dispatchEvent(new Event("pijatin_customer_notif_updated"));
      window.dispatchEvent(new Event("pijatin_notif_read_updated"));
    }
  } catch (e) {
    console.error("Gagal menambahkan event notifikasi:", e);
  }
}

// --- CUSTOMER DISMISSED ---
export function getCustomerDismissedNotifIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOMER_DISMISSED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function dismissCustomerNotification(id: string) {
  if (typeof window === "undefined") return;
  try {
    const list = getCustomerDismissedNotifIds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem(CUSTOMER_DISMISSED_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event("pijatin_customer_notif_updated"));
    }
  } catch (e) {
    console.error(e);
  }
}

export function clearAllCustomerNotifications(allIds: string[]) {
  if (typeof window === "undefined") return;
  try {
    const list = Array.from(new Set([...getCustomerDismissedNotifIds(), ...allIds]));
    localStorage.setItem(CUSTOMER_DISMISSED_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("pijatin_customer_notif_updated"));
  } catch (e) {
    console.error(e);
  }
}

// --- THERAPIST DISMISSED ---
export function getTherapistDismissedNotifIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(THERAPIST_DISMISSED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function dismissTherapistNotification(id: string) {
  if (typeof window === "undefined") return;
  try {
    const list = getTherapistDismissedNotifIds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem(THERAPIST_DISMISSED_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event("pijatin_notif_read_updated"));
    }
  } catch (e) {
    console.error(e);
  }
}

export function clearAllTherapistNotifications(allIds: string[]) {
  if (typeof window === "undefined") return;
  try {
    const list = Array.from(new Set([...getTherapistDismissedNotifIds(), ...allIds]));
    localStorage.setItem(THERAPIST_DISMISSED_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("pijatin_notif_read_updated"));
  } catch (e) {
    console.error(e);
  }
}
