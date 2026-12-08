// Helper utilities untuk mengelola status pesan chat terapis (read / unread)
// Disimpan di localStorage agar persisten antar halaman (Dashboard, List Chat, dan Detail Chat)

export interface ChatThread {
  id: string;
  name: string;
  role: string;
  peopleCount: number;
  date: string;
  status: string;
  unreadCount: number;
}

const DEFAULT_CHATS: ChatThread[] = [
  {
    id: "chat-1",
    name: "Matt Shadow",
    role: "Customer",
    peopleCount: 2,
    date: "25 Agustus 2025",
    status: "Dijadwalkan",
    unreadCount: 5,
  },
  {
    id: "chat-2",
    name: "Azen Wahyu",
    role: "Customer",
    peopleCount: 1,
    date: "26 Agustus 2025",
    status: "Dijadwalkan",
    unreadCount: 4,
  },
  {
    id: "chat-3",
    name: "Alamo Hubyan",
    role: "Customer",
    peopleCount: 1,
    date: "26 Agustus 2025",
    status: "Dijadwalkan",
    unreadCount: 4,
  },
];

const READ_CHATS_KEY = "pijatin_terapis_read_chats";

export function getReadChatIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(READ_CHATS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function markChatAsRead(chatId: string) {
  if (typeof window === "undefined") return;
  try {
    const current = getReadChatIds();
    if (!current.includes(chatId)) {
      current.push(chatId);
      localStorage.setItem(READ_CHATS_KEY, JSON.stringify(current));
      // Dispatch custom event agar halaman lain (dashboard / list) langsung terupdate real-time
      window.dispatchEvent(new Event("pijatin_chat_read_updated"));
    }
  } catch (e) {
    console.error("Gagal menyimpan status baca chat:", e);
  }
}

export function getTherapistChats(): ChatThread[] {
  const readIds = getReadChatIds();
  return DEFAULT_CHATS.map((c) => ({
    ...c,
    unreadCount: readIds.includes(c.id) ? 0 : c.unreadCount,
  }));
}

export function getUnreadChatCount(): number {
  const chats = getTherapistChats();
  return chats.reduce((acc, curr) => acc + (curr.unreadCount > 0 ? 1 : 0), 0);
}
