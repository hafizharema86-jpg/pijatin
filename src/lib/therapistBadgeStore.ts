// Helper store untuk mengelola status baca notifikasi, riwayat layanan, dan profil terapis
// Disimpan di localStorage agar badge notifikasi merah otomatis sinkron dan hilang saat dibuka

const READ_NOTIFS_KEY = "pijatin_terapis_read_notifs";
const VISITED_HISTORY_KEY = "pijatin_terapis_visited_history";
const VISITED_PROFILE_KEY = "pijatin_terapis_visited_profile";

// --- NOTIFIKASI ---
export function getReadNotificationIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(READ_NOTIFS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function markNotificationAsRead(notifId: string) {
  if (typeof window === "undefined") return;
  try {
    const list = getReadNotificationIds();
    if (!list.includes(notifId)) {
      list.push(notifId);
      localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event("pijatin_notif_read_updated"));
    }
  } catch (e) {
    console.error(e);
  }
}

export function markAllNotificationsAsRead(allIds: string[]) {
  if (typeof window === "undefined") return;
  try {
    const list = Array.from(new Set([...getReadNotificationIds(), ...allIds]));
    localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("pijatin_notif_read_updated"));
  } catch (e) {
    console.error(e);
  }
}

export function hasUnreadNotifications(allIds: string[]): boolean {
  const read = getReadNotificationIds();
  return allIds.some((id) => !read.includes(id));
}

// --- RIWAYAT / PESANAN SELESAI ---
export function hasVisitedHistory(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(VISITED_HISTORY_KEY) === "true";
}

export function markHistoryAsVisited() {
  if (typeof window === "undefined") return;
  localStorage.setItem(VISITED_HISTORY_KEY, "true");
  window.dispatchEvent(new Event("pijatin_history_visited_updated"));
}

// --- PROFIL / VERIFIKASI ---
export function hasVisitedProfile(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(VISITED_PROFILE_KEY) === "true";
}

export function markProfileAsVisited() {
  if (typeof window === "undefined") return;
  localStorage.setItem(VISITED_PROFILE_KEY, "true");
  window.dispatchEvent(new Event("pijatin_profile_visited_updated"));
}
