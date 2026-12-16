"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, Paperclip, Camera, Send, Smile, Mic } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useAuth } from "@/context/AuthContext";
import { markChatAsRead, getTherapistChats } from "@/lib/therapistChatStore";
import { getTherapistOrdersMeta } from "@/lib/therapistOrderStore";

function ChatCustomerDetailContent() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const chatId = (params?.id as string) || "chat-1";

  // Tandai pesan sudah dibaca begitu terapis membuka halaman chat ini
  useEffect(() => {
    if (chatId) {
      markChatAsRead(chatId);
    }
  }, [chatId]);

  const therapistName = user?.name ? user.name.split(" ")[0] : "Antares";
  const currentThread = getTherapistChats().find((c) => c.id === chatId);
  const customerDisplayName = currentThread?.name || "Matt Shadow";
  const baseOrderId = chatId.split("__")[0];
  const orderMeta = typeof window !== "undefined" ? getTherapistOrdersMeta()[baseOrderId] : undefined;
  const isChatClosed = orderMeta?.status === "Selesai" || orderMeta?.status === "Dibatalkan";
  const storageKey = `pijatin_chat_messages_${chatId}`;

  // Data default riwayat chat
  const [messages, setMessages] = useState<Array<{
    id: string;
    sender: string;
    senderName: string;
    role: string;
    text: string;
  }>>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return [
      {
        id: "msg-1",
        sender: "customer",
        senderName: customerDisplayName,
        role: "Customer",
        text: currentThread && !chatId.startsWith("chat-")
          ? `Halo kak, saya ${customerDisplayName} untuk pesanan #${chatId}. Mohon konfirmasinya ya.`
          : "Permisi kak konfirmasi untuk jam 15.00 jangan lupa pemesanan saya jika suda samapi lokasi kabrin ya kak..",
      },
      {
        id: "msg-2",
        sender: "terapis",
        senderName: `Terapis (${therapistName})`,
        role: "Terapis",
        text: "siap kak, terimakasih sudah mengkonfirmasi saya datang tepat waktu pastinya :)",
      },
    ];
  });

  const [inputText, setInputText] = useState("Perimisi mimi mautanayak2......|");
  const [showKeyboard, setShowKeyboard] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSend = () => {
    if (isChatClosed) return;
    const textToSend = inputText.replace("|", "").trim();
    if (!textToSend) return;

    const newMsg = {
      id: `msg-${Date.now()}`,
      sender: "terapis",
      senderName: `Terapis (${therapistName})`,
      role: "Terapis",
      text: textToSend,
    };

    setMessages((prev: any[]) => {
      const updated = [...prev, newMsg];
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    setInputText("");
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* HEADER HIJAU TEAL (Status Bar iOS)                                        */}
        {/* ========================================================================= */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />
        </div>

        {/* ========================================================================= */}
        {/* TOP BREADCRUMB: < Chat Customer                                          */}
        {/* ========================================================================= */}
        <div className="px-5 pt-3.5 pb-2.5 flex items-center gap-1.5 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => router.push("/terapis/chat")}
            className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
            aria-label="Kembali"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>
          <h1 className="text-[11px] font-bold text-neutral-900 tracking-tight">
            Chat Customer
          </h1>
        </div>

        {/* ========================================================================= */}
        {/* AREA PESAN CHAT                                                           */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 scrollbar-none">
          {messages.map((msg) => {
            const isCustomer = msg.sender === "customer";

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isCustomer ? "items-start" : "items-end"}`}
              >
                {/* Bubble Chat Hijau Tua Sesuai Mockup */}
                <div
                  className={`max-w-[85%] rounded-[18px] p-3 text-white shadow-xs ${
                    isCustomer
                      ? "bg-[#0b5f56] rounded-tl-sm"
                      : "bg-[#0b5f56] rounded-tr-sm"
                  }`}
                >
                  {/* Header Bubble: Nama & Icon User */}
                  <div className={`flex items-center gap-1.5 mb-1 ${isCustomer ? "justify-start" : "justify-end"}`}>
                    {isCustomer && (
                      <div className="w-4 h-4 rounded-full border border-white/80 flex items-center justify-center shrink-0">
                        <svg className="w-2.5 h-2.5 stroke-white fill-none stroke-[2]" viewBox="0 0 24 24">
                          <circle cx="12" cy="7" r="4" />
                          <path d="M5.5 21a8.5 8.5 0 0 1 13 0" />
                        </svg>
                      </div>
                    )}

                    <span className="text-[10px] font-bold tracking-tight">
                      {msg.senderName}
                    </span>

                    {!isCustomer && (
                      <div className="w-4 h-4 rounded-full border border-white/80 flex items-center justify-center shrink-0">
                        <svg className="w-2.5 h-2.5 stroke-white fill-none stroke-[2]" viewBox="0 0 24 24">
                          <circle cx="12" cy="7" r="4" />
                          <path d="M5.5 21a8.5 8.5 0 0 1 13 0" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Isi Pesan */}
                  <p className="text-[9.5px] leading-relaxed text-white/95 font-normal">
                    {msg.text}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* ========================================================================= */}
        {/* INPUT BAR: ATTACH, CAMERA, TEXT INPUT, SEND BUTTON                       */}
        {/* ========================================================================= */}
        <div className="px-3 pt-2 pb-2 bg-white flex items-center gap-2 shrink-0">
          {/* Input Box Capsule Abu-Abu */}
          <div className="flex-1 bg-[#eceef0] rounded-full px-3 py-1.5 flex items-center gap-2">
            <button
              type="button"
              className="text-[#0b5f56] hover:opacity-80 transition-opacity cursor-pointer shrink-0"
              aria-label="Lampiran"
            >
              <Paperclip className="w-4 h-4 stroke-[2.2] -rotate-45" />
            </button>
            <button
              type="button"
              className="text-[#0b5f56] hover:opacity-80 transition-opacity cursor-pointer shrink-0"
              aria-label="Kamera"
            >
              <Camera className="w-4 h-4 stroke-[2.2]" />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
              onFocus={() => setShowKeyboard(true)}
              placeholder="Ketik pesan..."
              className="flex-1 bg-transparent text-[10.5px] text-neutral-800 focus:outline-none placeholder:text-neutral-400"
            />
          </div>

          {/* Tombol Send Bulat Hijau Teal */}
          <button
            type="button"
            onClick={handleSend}
            className="w-8 h-8 rounded-full bg-[#0b5f56] hover:bg-[#084e46] active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-xs"
            aria-label="Kirim Pesan"
          >
            <Send className="w-3.5 h-3.5 fill-white stroke-none ml-0.5" />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* SIMULATED IOS KEYBOARD (PERSIS SEPERTI PADA MOCKUP FOTO SEBELAH KANAN)     */}
        {/* ========================================================================= */}
        {showKeyboard && (
          <div className="bg-[#d2d5db] pt-1.5 pb-2 px-1 shrink-0 select-none">
            {/* Quick Suggestions Bar */}
            <div className="flex justify-around text-neutral-800 text-[11px] pb-1.5 font-normal">
              <span>I</span>
              <span>I'm</span>
              <span>we</span>
            </div>

            {/* Row 1 */}
            <div className="flex justify-center gap-1 mb-1.5">
              {["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"].map((char) => (
                <button
                  key={char}
                  onClick={() => setInputText((prev) => prev.replace("|", "") + char)}
                  className="w-[33px] h-[38px] bg-white rounded-[5px] text-[15px] font-medium text-neutral-900 shadow-xs flex items-center justify-center active:bg-neutral-200"
                >
                  {char}
                </button>
              ))}
            </div>

            {/* Row 2 */}
            <div className="flex justify-center gap-1 mb-1.5 px-3">
              {["a", "s", "d", "f", "g", "h", "j", "k", "l"].map((char) => (
                <button
                  key={char}
                  onClick={() => setInputText((prev) => prev.replace("|", "") + char)}
                  className="w-[33px] h-[38px] bg-white rounded-[5px] text-[15px] font-medium text-neutral-900 shadow-xs flex items-center justify-center active:bg-neutral-200"
                >
                  {char}
                </button>
              ))}
            </div>

            {/* Row 3: Shift, Characters, Backspace */}
            <div className="flex justify-center gap-1 mb-1.5">
              <button
                type="button"
                className="w-[42px] h-[38px] bg-[#abb0ba] rounded-[5px] text-neutral-900 shadow-xs flex items-center justify-center active:bg-neutral-300"
              >
                <svg className="w-4 h-4 stroke-neutral-800 fill-none stroke-[2]" viewBox="0 0 24 24">
                  <path d="M12 4v16m0-16l-6 6m6-6l6 6" />
                </svg>
              </button>

              {["z", "x", "c", "v", "b", "n", "m"].map((char) => (
                <button
                  key={char}
                  onClick={() => setInputText((prev) => prev.replace("|", "") + char)}
                  className="w-[33px] h-[38px] bg-white rounded-[5px] text-[15px] font-medium text-neutral-900 shadow-xs flex items-center justify-center active:bg-neutral-200"
                >
                  {char}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setInputText((prev) => prev.slice(0, -1))}
                className="w-[42px] h-[38px] bg-[#abb0ba] rounded-[5px] text-neutral-900 shadow-xs flex items-center justify-center active:bg-neutral-300"
              >
                <svg className="w-4 h-4 stroke-neutral-800 fill-none stroke-[2]" viewBox="0 0 24 24">
                  <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
                  <line x1="18" y1="9" x2="12" y2="15" />
                  <line x1="12" y1="9" x2="18" y2="15" />
                </svg>
              </button>
            </div>

            {/* Row 4: 123, Emoji, Space, Return, Mic */}
            <div className="flex justify-between items-center gap-1.5 px-1 pt-0.5">
              <button
                type="button"
                className="w-12 h-[38px] bg-[#abb0ba] rounded-[5px] text-[12px] font-medium text-neutral-900 shadow-xs flex items-center justify-center active:bg-neutral-300"
              >
                123
              </button>

              <button
                type="button"
                onClick={handleSend}
                className="flex-1 h-[38px] bg-white rounded-[5px] text-[12px] font-medium text-neutral-800 shadow-xs flex items-center justify-center active:bg-neutral-200"
              >
                space
              </button>

              <button
                type="button"
                onClick={handleSend}
                className="w-16 h-[38px] bg-[#abb0ba] rounded-[5px] text-[12px] font-medium text-neutral-900 shadow-xs flex items-center justify-center active:bg-neutral-300"
              >
                return
              </button>
            </div>

            {/* Bottom Keyboard Icons */}
            <div className="flex justify-between items-center px-4 pt-2">
              <Smile className="w-5 h-5 text-neutral-700" />
              <Mic className="w-5 h-5 text-neutral-700" />
            </div>

            {/* Home Indicator */}
            <div className="pt-2 pb-1 flex justify-center">
              <div className="w-32 h-1 bg-neutral-800 rounded-full" />
            </div>
          </div>
        )}

        {!showKeyboard && (
          <div className="pb-1.5 pt-1 flex justify-center bg-white shrink-0">
            <div className="w-32 h-1 bg-neutral-300 rounded-full" />
          </div>
        )}
      </main>
    </div>
  );
}

export default function ChatCustomerDetailPage() {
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
      <ChatCustomerDetailContent />
    </Suspense>
  );
}

