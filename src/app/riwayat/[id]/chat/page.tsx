"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, Send, Lock } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { getTherapistOrdersMeta } from "@/lib/therapistOrderStore";

interface ChatMessage {
  id: string;
  sender: "customer" | "terapis";
  senderName: string;
  role: string;
  text: string;
}

function CustomerChatContent() {
  const router = useRouter();
  const params = useParams();
  const { allOrders, orders } = useCart();
  const { user } = useAuth();
  const orderId = (params?.id as string) || "";

  const sourceOrders = allOrders && allOrders.length > 0 ? allOrders : orders;
  const matchedOrder = sourceOrders.find((o) => o.id === orderId);
  const meta = typeof window !== "undefined" ? getTherapistOrdersMeta()[orderId] : undefined;

  const currentStatus = meta?.status || matchedOrder?.status || "Diproses";
  const isChatClosed = currentStatus === "Selesai" || currentStatus === "Dibatalkan";

  const totalSlots = matchedOrder?.items
    ? matchedOrder.items.reduce((acc: number, it: any) => acc + (it.qty || 1), 0)
    : (meta?.totalTherapistsNeeded || 1);
  const isMultiTherapist = totalSlots > 1 || Boolean(meta?.therapist2);

  const [selectedSlot, setSelectedSlot] = useState<1 | 2 | null>(null);
  const activeChatId = isMultiTherapist
    ? `${orderId}__item-${selectedSlot || 1}`
    : orderId;

  const customerName = user?.name || "Customer";
  const therapistName = isMultiTherapist
    ? (selectedSlot === 2 ? (meta?.therapist2 || "Terapis 2") : (meta?.therapist1 || "Terapis 1"))
    : (meta?.takenByTherapist || matchedOrder?.therapist || "Terapis");

  const storageKey = `pijatin_chat_messages_${activeChatId}`;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!orderId) return;
    try {
      const saved = isMultiTherapist
        ? localStorage.getItem(storageKey)
        : (localStorage.getItem(storageKey) || localStorage.getItem(`pijatin_chat_messages_${orderId}`));
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        setMessages([
          {
            id: "msg-init-1",
            sender: "terapis",
            senderName: `Terapis (${therapistName})`,
            role: "Terapis",
            text: `Halo kak ${customerName}, pesanan #${orderId} sudah saya ambil ya. Saya ${therapistName} akan tiba sesuai jadwal.`,
          },
        ]);
      }
    } catch {
      // ignore
    }
  }, [orderId, storageKey, therapistName, customerName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (isChatClosed) return;
    const textToSend = inputText.trim();
    if (!textToSend) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "customer",
      senderName: customerName,
      role: "Customer",
      text: textToSend,
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    setInputText("");
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Jika multi-terapis dan belum memilih terapis, tampilkan daftar profil terapis ala WhatsApp
  if (isMultiTherapist && selectedSlot === null) {
    const therapistList = [
      {
        slot: 1 as const,
        name: meta?.therapist1 || "Terapis 1",
        subtitle: "Terapis 1 • Pesanan #" + orderId,
      },
      {
        slot: 2 as const,
        name: meta?.therapist2 || "Terapis 2",
        subtitle: "Terapis 2 • Pesanan #" + orderId,
      },
    ];

    return (
      <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
        <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
          <div className="bg-[#086358] text-white shrink-0">
            <IPhoneStatusBar theme="light" time="9:41" />
          </div>

          <div className="px-5 pt-3.5 pb-2.5 flex items-center gap-1.5 shrink-0 bg-white border-b border-neutral-100">
            <button
              type="button"
              onClick={() => router.push(`/riwayat/${orderId}`)}
              className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>
            <h1 className="text-[11px] font-bold text-neutral-900 tracking-tight">
              Chat Terapis
            </h1>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pt-3 pb-6 space-y-2.5 scrollbar-none">
            {therapistList.map((t) => (
              <div
                key={t.slot}
                onClick={() => setSelectedSlot(t.slot)}
                className="bg-[#f6f7f8] rounded-[20px] px-3.5 py-3 flex items-center justify-between cursor-pointer hover:bg-neutral-100 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full border-2 border-[#0b5f56] bg-white flex items-center justify-center text-[#0b5f56] shrink-0">
                    <svg className="w-6 h-6 stroke-current fill-none stroke-[2]" viewBox="0 0 24 24">
                      <circle cx="12" cy="7" r="4" />
                      <path d="M5.5 21a8.5 8.5 0 0 1 13 0" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                      {t.name}
                    </h3>
                    <p className="text-[10px] text-neutral-500 mt-0.5">{t.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${
                    isChatClosed ? "bg-neutral-200 text-neutral-500" : "bg-emerald-50 text-[#086358]"
                  }`}
                >
                  {isChatClosed ? "Selesai" : "Chat"}
                </span>
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />
        </div>

        <div className="px-5 pt-3.5 pb-2.5 flex items-center justify-between shrink-0 bg-white border-b border-neutral-100">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (isMultiTherapist) {
                  setSelectedSlot(null);
                } else {
                  router.push(`/riwayat/${orderId}`);
                }
              }}
              className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>
            <div>
              <h1 className="text-[11px] font-bold text-neutral-900 tracking-tight">
                Chat Terapis ({therapistName})
              </h1>
              <p className="text-[9px] text-neutral-500">Pesanan #{orderId}</p>
            </div>
          </div>
          <span
            className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${
              isChatClosed ? "bg-neutral-100 text-neutral-500" : "bg-emerald-50 text-[#086358]"
            }`}
          >
            {isChatClosed ? "Selesai" : "Aktif"}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 scrollbar-none">
          {messages.map((msg) => {
            const isCustomer = msg.sender === "customer";
            // Jika multi-terapis dan belum memilih terapis, tampilkan daftar profil terapis ala WhatsApp
  if (isMultiTherapist && selectedSlot === null) {
    const therapistList = [
      {
        slot: 1 as const,
        name: meta?.therapist1 || "Terapis 1",
        subtitle: "Terapis 1 • Pesanan #" + orderId,
      },
      {
        slot: 2 as const,
        name: meta?.therapist2 || "Terapis 2",
        subtitle: "Terapis 2 • Pesanan #" + orderId,
      },
    ];

    return (
      <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
        <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
          <div className="bg-[#086358] text-white shrink-0">
            <IPhoneStatusBar theme="light" time="9:41" />
          </div>

          <div className="px-5 pt-3.5 pb-2.5 flex items-center gap-1.5 shrink-0 bg-white border-b border-neutral-100">
            <button
              type="button"
              onClick={() => router.push(`/riwayat/${orderId}`)}
              className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>
            <h1 className="text-[11px] font-bold text-neutral-900 tracking-tight">
              Chat Terapis
            </h1>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pt-3 pb-6 space-y-2.5 scrollbar-none">
            {therapistList.map((t) => (
              <div
                key={t.slot}
                onClick={() => setSelectedSlot(t.slot)}
                className="bg-[#f6f7f8] rounded-[20px] px-3.5 py-3 flex items-center justify-between cursor-pointer hover:bg-neutral-100 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full border-2 border-[#0b5f56] bg-white flex items-center justify-center text-[#0b5f56] shrink-0">
                    <svg className="w-6 h-6 stroke-current fill-none stroke-[2]" viewBox="0 0 24 24">
                      <circle cx="12" cy="7" r="4" />
                      <path d="M5.5 21a8.5 8.5 0 0 1 13 0" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                      {t.name}
                    </h3>
                    <p className="text-[10px] text-neutral-500 mt-0.5">{t.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${
                    isChatClosed ? "bg-neutral-200 text-neutral-500" : "bg-emerald-50 text-[#086358]"
                  }`}
                >
                  {isChatClosed ? "Selesai" : "Chat"}
                </span>
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
              <div
                key={msg.id}
                className={`flex flex-col ${isCustomer ? "items-end" : "items-start"}`}
              >
                <span className="text-[9px] text-neutral-400 mb-1 px-1">
                  {msg.senderName}
                </span>
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[11px] leading-relaxed ${
                    isCustomer
                      ? "bg-[#086358] text-white rounded-br-sm"
                      : "bg-[#f1f3f5] text-neutral-800 rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {isChatClosed ? (
          <div className="px-4 py-3 bg-neutral-100 border-t border-neutral-200 flex items-center justify-center gap-2 text-neutral-500 shrink-0">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <p className="text-[10px] font-medium text-center">
              Pesanan telah {currentStatus.toLowerCase()}. Chat ditutup untuk menjaga privasi.
            </p>
          </div>
        ) : (
          <div className="px-4 py-3 bg-white border-t border-neutral-100 flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ketik pesan ke terapis..."
              className="flex-1 bg-neutral-100 rounded-full px-4 py-2 text-[11px] text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#086358]"
            />
            <button
              type="button"
              onClick={handleSend}
              className="w-8 h-8 rounded-full bg-[#086358] text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition-all cursor-pointer shrink-0"
              aria-label="Kirim pesan"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default function CustomerChatPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900" />}>
      <CustomerChatContent />
    </Suspense>
  );
}
