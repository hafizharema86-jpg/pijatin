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
const DYNAMIC_CHATS_KEY = "pijatin_terapis_dynamic_chats";

export function getDynamicChats(): ChatThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DYNAMIC_CHATS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function ensureChatThreadForOrder(order: {
  orderId: string;
  customerName: string;
  therapistName?: string;
  peopleCount?: number;
  date: string;
  status?: string;
}) {
  if (typeof window === "undefined") return;
  try {
    const current = getDynamicChats();
    const exists = current.some((c) => c.id === order.orderId);
    if (!exists) {
      const newThread: ChatThread = {
        id: order.orderId,
        name: order.customerName || "Customer",
        role: "Customer",
        peopleCount: order.peopleCount || 1,
        date: order.date || "Hari Ini",
        status: order.status || "Dijadwalkan",
        unreadCount: 1,
      };
      localStorage.setItem(DYNAMIC_CHATS_KEY, JSON.stringify([newThread, ...current]));
      window.dispatchEvent(new Event("pijatin_chat_read_updated"));
    }

    // Seed pesan otomatis dari terapis ke customer sejak pesanan diambil
    const msgKey = `pijatin_chat_messages_${order.orderId}`;
    if (!localStorage.getItem(msgKey)) {
      const tName = order.therapistName || "Terapis";
      const cName = order.customerName || "Customer";
      const initialMessages = [
        {
          id: `msg-auto-${Date.now()}`,
          sender: "terapis",
          senderName: `Terapis (${tName})`,
          role: "Terapis",
          text: `Halo kak ${cName}, pesanan #${order.orderId} sudah saya ambil ya. Saya ${tName} akan tiba sesuai jadwal.`,
        },
      ];
      localStorage.setItem(msgKey, JSON.stringify(initialMessages));
    }
  } catch (e) {
    console.error("Gagal membuat thread chat pesanan:", e);
  }
}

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

export function appendAutoTherapistMessage(
  orderId: string,
  therapistName: string,
  text: string
) {
  if (typeof window === "undefined" || !orderId) return;
  try {
    const msgKey = `pijatin_chat_messages_${orderId}`;
    const raw = localStorage.getItem(msgKey);
    const current = raw ? JSON.parse(raw) : [];
    const newMsg = {
      id: `msg-auto-${Date.now()}`,
      sender: "terapis",
      senderName: `Terapis (${therapistName})`,
      role: "Terapis",
      text,
    };
    localStorage.setItem(msgKey, JSON.stringify([...current, newMsg]));
    window.dispatchEvent(new Event("pijatin_chat_read_updated"));
  } catch (e) {
    console.error("Gagal menambahkan pesan otomatis terapis:", e);
  }
}

export function getTherapistChats(): ChatThread[] {
  const readIds = getReadChatIds();
  const dynamicChats = getDynamicChats();
  const combined = [...dynamicChats, ...DEFAULT_CHATS];
  return combined.map((c) => ({
    ...c,
    unreadCount: readIds.includes(c.id) ? 0 : c.unreadCount,
  }));
}

export function getUnreadChatCount(): number {
  const chats = getTherapistChats();
  return chats.reduce((acc, curr) => acc + (curr.unreadCount > 0 ? 1 : 0), 0);
}
