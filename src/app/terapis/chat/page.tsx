"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Users, Calendar } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { getTherapistChats, ChatThread } from "@/lib/therapistChatStore";

function ChatLayananContent() {
  const router = useRouter();
  const [chats, setChats] = useState<ChatThread[]>([]);

  useEffect(() => {
    setChats(getTherapistChats());

    const handleUpdate = () => {
      setChats(getTherapistChats());
    };

    window.addEventListener("pijatin_chat_read_updated", handleUpdate);
    return () => {
      window.removeEventListener("pijatin_chat_read_updated", handleUpdate);
    };
  }, []);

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
        {/* TOP BREADCRUMB: < Chat Layanan                                           */}
        {/* ========================================================================= */}
        <div className="px-5 pt-3.5 pb-2.5 flex items-center gap-1.5 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => router.push("/terapis/dashboard")}
            className="p-1 -ml-2 text-neutral-800 hover:opacity-75 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
            aria-label="Kembali"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>
          <h1 className="text-[11px] font-bold text-neutral-900 tracking-tight">
            Chat Layanan
          </h1>
        </div>

        {/* ========================================================================= */}
        {/* DAFTAR CHAT CUSTOMER                                                      */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6 space-y-3 scrollbar-none">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => router.push(`/terapis/chat/${chat.id}`)}
              className="relative bg-[#f6f7f8] rounded-[22px] px-3.5 py-3 flex items-center justify-between cursor-pointer hover:bg-neutral-100/90 active:scale-[0.99] transition-all"
            >
              <div className="flex items-center gap-3">
                {/* Avatar Icon Bulat Hijau Teal */}
                <div className="w-11 h-11 rounded-full border-2 border-[#0b5f56] bg-white flex items-center justify-center text-[#0b5f56] shrink-0">
                  <svg className="w-6 h-6 stroke-current fill-none stroke-[2]" viewBox="0 0 24 24">
                    <circle cx="12" cy="7" r="4" />
                    <path d="M5.5 21a8.5 8.5 0 0 1 13 0" />
                  </svg>
                </div>

                {/* Nama & Info Detail */}
                <div>
                  <h3 className="text-xs font-bold text-neutral-900 leading-tight">
                    {chat.name}{" "}
                    <span className="text-[10px] font-normal text-neutral-500">
                      ({chat.role})
                    </span>
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-[9px] text-neutral-500">
                    <span className="flex items-center gap-0.5">
                      <Users className="w-3 h-3 text-neutral-400 stroke-[2]" />
                      <span>{chat.peopleCount}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-neutral-400 stroke-[2]" />
                      <span>{chat.date}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Dijadwalkan & Unread Badge Bulat Merah */}
              <div className="flex items-center gap-2">
                <span className="text-[8.5px] font-medium text-[#7ea9cb]">
                  {chat.status}
                </span>
                {chat.unreadCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center ring-1 ring-white shrink-0">
                    {chat.unreadCount}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* iOS Home Indicator Bar */}
        <div className="pb-1.5 pt-1 flex justify-center bg-white shrink-0">
          <div className="w-32 h-1 bg-neutral-300 rounded-full" />
        </div>
      </main>
    </div>
  );
}

export default function ChatLayananPage() {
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
      <ChatLayananContent />
    </Suspense>
  );
}

