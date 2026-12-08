"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, Star, Check } from "lucide-react";
import IPhoneStatusBar from "@/components/IPhoneStatusBar";
import { useCart } from "@/context/CartContext";
import { getTherapistOrdersMeta } from "@/lib/therapistOrderStore";

function UlasanPageContent() {
  const router = useRouter();
  const params = useParams();
  const { orders } = useCart();
  const orderId = params?.id as string;

  const order = useMemo(() => {
    return orders.find((o) => o.id === orderId);
  }, [orders, orderId]);

  const therapistMeta = useMemo(() => {
    if (!orderId) return null;
    return getTherapistOrdersMeta()[orderId] || null;
  }, [orderId]);

  const isMultiTherapist =
    therapistMeta?.totalTherapistsNeeded === 2 ||
    (order?.items && order.items.reduce((sum, it) => sum + (it.qty || 1), 0) >= 2) ||
    Boolean(therapistMeta?.therapist2);

  // Nama terapis
  const therapistName = therapistMeta?.therapist1 || order?.therapist?.replace("Terapis ", "") || "Terapis 1";
  const therapist2Name = therapistMeta?.therapist2 || "Terapis 2";
  const therapistImage =
    order?.imgUrl ||
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80";

  // State Rating & Review Terapis 1
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState<string>("");

  // State Rating & Review Terapis 2 (jika 2 terapis)
  const [rating2, setRating2] = useState<number>(0);
  const [hoverRating2, setHoverRating2] = useState<number>(0);
  const [reviewText2, setReviewText2] = useState<string>("");

  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);

  // Load existing review jika ada
  useEffect(() => {
    if (typeof window !== "undefined" && orderId) {
      try {
        const stored = localStorage.getItem("pijatin_order_reviews");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed[orderId]) {
            setRating(parsed[orderId].therapist1Review?.rating ?? parsed[orderId].rating ?? 0);
            setReviewText(parsed[orderId].therapist1Review?.feedback ?? parsed[orderId].feedback ?? "");
            if (parsed[orderId].therapist2Review) {
              setRating2(parsed[orderId].therapist2Review.rating || 0);
              setReviewText2(parsed[orderId].therapist2Review.feedback || "");
            }
          }
        }
      } catch (e) {
        // ignore
      }
    }
  }, [orderId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      alert(isMultiTherapist ? "Silakan berikan rating bintang untuk Terapis 1 terlebih dahulu." : "Silakan berikan rating bintang terlebih dahulu.");
      return;
    }
    if (isMultiTherapist && rating2 === 0) {
      alert("Silakan berikan rating bintang untuk Terapis 2 terlebih dahulu.");
      return;
    }

    if (typeof window !== "undefined" && orderId) {
      try {
        const stored = localStorage.getItem("pijatin_order_reviews") || "{}";
        const parsed = JSON.parse(stored);
        const avgRating = isMultiTherapist ? Math.round((rating + rating2) / 2) : rating;
        parsed[orderId] = {
          rating: avgRating,
          feedback: isMultiTherapist ? `Terapis 1: ${reviewText} | Terapis 2: ${reviewText2}` : reviewText,
          date: new Date().toLocaleDateString("id-ID"),
          therapist: isMultiTherapist ? `${therapistName} & ${therapist2Name}` : therapistName,
          ...(isMultiTherapist
            ? {
                therapist1Review: { therapist: therapistName, rating, feedback: reviewText },
                therapist2Review: { therapist: therapist2Name, rating: rating2, feedback: reviewText2 },
              }
            : {}),
        };
        localStorage.setItem("pijatin_order_reviews", JSON.stringify(parsed));
      } catch (err) {
        console.error(err);
      }
    }

    setShowSuccessModal(true);
  };

  return (
    <div className="min-h-screen bg-neutral-900 sm:py-8 flex items-center justify-center p-0 selection:bg-[#086358] selection:text-white">
      {/* Mobile Frame Container */}
      <main className="relative w-full max-w-[400px] min-h-screen sm:min-h-0 sm:h-[844px] sm:max-h-[96vh] sm:rounded-[52px] sm:ring-[10px] sm:ring-neutral-800/90 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col bg-white text-neutral-800 select-none">
        
        {/* ========================================================================= */}
        {/* HEADER HIJAU TEAL DENGAN STATUS BAR (PERSIS MOCKUP)                       */}
        {/* ========================================================================= */}
        <div className="bg-[#086358] text-white shrink-0">
          <IPhoneStatusBar theme="light" time="9:41" />

          {/* Header Title Bar: < Ulasan */}
          <div className="pt-1.5 pb-3.5 px-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
            <h1 className="text-sm font-bold tracking-wide text-white">
              Ulasan
            </h1>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* KONTEN UTAMA ULASAN                                                       */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto px-6 pt-6 pb-10 flex flex-col items-center">
          <form onSubmit={handleSubmit} className="w-full space-y-6 flex flex-col items-center">
            {/* Bagian Terapis 1 */}
            <div className="w-full flex flex-col items-center bg-[#f6f7f8] rounded-2xl p-4 border border-neutral-100">
              {isMultiTherapist && (
                <span className="text-[10px] font-bold text-[#086358] bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full mb-2">
                  Terapis 1
                </span>
              )}
              <div className="w-20 h-20 rounded-full p-1 border-2 border-[#086358] flex items-center justify-center overflow-hidden bg-neutral-100 shadow-sm">
                <img
                  src={therapistImage}
                  alt={therapistName}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <h2 className="text-xs font-bold text-neutral-900 mt-2.5 text-center">
                {therapistName}
              </h2>
              <div className="flex items-center gap-1.5 mt-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = (hoverRating || rating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="p-1 transition-transform hover:scale-110 active:scale-95 cursor-pointer text-neutral-700"
                      aria-label={`Bintang ${star} Terapis 1`}
                    >
                      <Star
                        className={`w-6 h-6 stroke-[1.5] ${
                          isFilled
                            ? "fill-amber-400 text-amber-400 stroke-amber-400"
                            : "text-neutral-600 fill-transparent stroke-neutral-600"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <div className="w-full mt-3">
                <label className="text-[11px] font-medium text-neutral-800 block mb-1.5">
                  Tulis ulasan untuk {isMultiTherapist ? "Terapis 1" : "terapis kami"} <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={isMultiTherapist ? 3 : 5}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Bagikan pengalaman Anda..."
                  required
                  className="w-full p-3 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none text-neutral-800 bg-white resize-none shadow-2xs leading-relaxed"
                />
              </div>
            </div>

            {/* Bagian Terapis 2 (Khusus pesanan 2 terapis) */}
            {isMultiTherapist && (
              <div className="w-full flex flex-col items-center bg-[#f6f7f8] rounded-2xl p-4 border border-neutral-100">
                <span className="text-[10px] font-bold text-[#086358] bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full mb-2">
                  Terapis 2
                </span>
                <div className="w-20 h-20 rounded-full p-1 border-2 border-[#086358] flex items-center justify-center overflow-hidden bg-neutral-100 shadow-sm">
                  <img
                    src={therapistImage}
                    alt={therapist2Name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <h2 className="text-xs font-bold text-neutral-900 mt-2.5 text-center">
                  {therapist2Name}
                </h2>
                <div className="flex items-center gap-1.5 mt-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const isFilled = (hoverRating2 || rating2) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating2(star)}
                        onMouseLeave={() => setHoverRating2(0)}
                        onClick={() => setRating2(star)}
                        className="p-1 transition-transform hover:scale-110 active:scale-95 cursor-pointer text-neutral-700"
                        aria-label={`Bintang ${star} Terapis 2`}
                      >
                        <Star
                          className={`w-6 h-6 stroke-[1.5] ${
                            isFilled
                              ? "fill-amber-400 text-amber-400 stroke-amber-400"
                              : "text-neutral-600 fill-transparent stroke-neutral-600"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="w-full mt-3">
                  <label className="text-[11px] font-medium text-neutral-800 block mb-1.5">
                    Tulis ulasan untuk Terapis 2 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={reviewText2}
                    onChange={(e) => setReviewText2(e.target.value)}
                    placeholder="Bagikan pengalaman Anda..."
                    required
                    className="w-full p-3 text-xs rounded-xl border border-[#489F90] focus:border-[#086358] focus:ring-1 focus:ring-[#086358] outline-none text-neutral-800 bg-white resize-none shadow-2xs leading-relaxed"
                  />
                </div>
              </div>
            )}

            {/* Tombol Kirim Teal Persis Mockup */}
            <button
              type="submit"
              className="w-36 h-10 bg-[#086358] hover:bg-[#064e45] active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center cursor-pointer"
            >
              Kirim
            </button>
          </form>

        </div>

        {/* ========================================================================= */}
        {/* MODAL SUKSES KIRIM ULASAN                                                 */}
        {/* ========================================================================= */}
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-[290px] bg-white rounded-3xl p-6 text-center space-y-3.5 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <Check className="w-7 h-7 stroke-[3]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900">
                  Ulasan Berhasil Dikirim!
                </h3>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                  Terima kasih telah memberikan ulasan untuk mitra terapis kami.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => router.push(`/riwayat/${orderId}`)}
                  className="w-full h-10 rounded-xl bg-[#086358] hover:bg-[#064e45] text-white text-xs font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>
        )}

        {/* iOS Home Indicator Bar */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-300 rounded-full pointer-events-none" />
      </main>
    </div>
  );
}

export default function UlasanPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white text-xs">Memuat...</div>}>
      <UlasanPageContent />
    </Suspense>
  );
}
