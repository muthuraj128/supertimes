"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  MessageCircle,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { WatchCard } from "@/components/WatchCard";
import { useStore } from "@/context/StoreContext";
import {
  buildSingleWatchWhatsAppUrl,
  formatINR,
  getDiscountPercent,
} from "@/lib/whatsapp";
import type { Watch } from "@/types/watch";

export function WatchDetailClient({
  watch,
  related,
}: {
  watch: Watch;
  related: Watch[];
}) {
  const { settings, addToBag, toggleWishlist, isWishlisted } = useStore();
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    watch.colors?.[0]?.name || watch.dial_color
  );
  const [copied, setCopied] = useState(false);

  const liked = isWishlisted(watch.id);
  const discount = getDiscountPercent(watch.price, watch.mrp);
  const images =
    watch.images && watch.images.length > 0
      ? watch.images
      : ["/images/watches/fastrack-stunners-blue.webp"];

  const currentUrl =
    typeof window !== "undefined" ? window.location.href : undefined;
  const waUrl = buildSingleWatchWhatsAppUrl(
    settings.whatsapp_number,
    watch,
    selectedColor,
    currentUrl
  );

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: watch.title,
          text: `Check out this ${watch.brand} watch at SuperTimes`,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-7 pb-28 lg:pb-14">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm text-slate-500 mb-5 overflow-x-auto no-scrollbar whitespace-nowrap">
        <Link href="/" className="hover:text-[#00A8C6]">
          Home
        </Link>
        <ChevronRight className="w-4 h-4 shrink-0" />
        <Link
          href={`/catalogue?brand=${watch.brand}`}
          className="hover:text-[#00A8C6]"
        >
          {watch.brand}
        </Link>
        <ChevronRight className="w-4 h-4 shrink-0" />
        <span className="font-semibold text-slate-900 truncate">
          {watch.sku}
        </span>
      </div>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Sticky Product Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-slate-100 border border-slate-200">
            <img
              src={images[selectedImageIdx] || images[0]}
              alt={watch.title}
              className="w-full h-full object-cover"
            />
            {watch.badge && (
              <span className="absolute top-4 left-0 bg-[#00A8C6] text-white text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-r-full shadow">
                {watch.badge}
              </span>
            )}
            <button
              type="button"
              onClick={handleShare}
              className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/95 shadow-md flex items-center justify-center hover:bg-white transition-colors"
              aria-label="Share watch link"
            >
              <Share2 className="w-5 h-5 text-slate-800" />
            </button>
            {copied && (
              <span className="absolute top-16 right-4 bg-slate-950 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow">
                Link copied!
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 ${
                    selectedImageIdx === i
                      ? "border-[#00A8C6]"
                      : "border-slate-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${watch.title} view ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & WhatsApp Order */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#00A8C6]">
              {watch.brand} • {watch.sku}
            </span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 text-[#00A8C6]">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < Math.round(watch.rating)
                        ? "fill-[#00A8C6] text-[#00A8C6]"
                        : "text-slate-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-slate-700">
                {watch.reviews_count} Reviews
              </span>
            </div>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 mt-2.5 leading-tight">
            {watch.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-500 mt-1.5">
            {watch.gender} Watch • {watch.category} • {watch.vibe}
          </p>

          {/* Price Block */}
          <div className="mt-6 p-5 rounded-2xl bg-[#ECFAFD] border border-cyan-200/80">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-950">
                {formatINR(watch.price)}
              </span>
              {watch.mrp > watch.price && (
                <span className="text-lg text-slate-400 line-through">
                  {formatINR(watch.mrp)}
                </span>
              )}
              {discount > 0 && (
                <span className="text-sm font-extrabold text-white bg-[#00A8C6] px-3 py-1 rounded-full">
                  {discount}% OFF
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
              Inclusive of all taxes • Genuine Manufacturer Warranty included
            </p>
          </div>

          {/* Availability */}
          <div className="mt-5 flex items-center gap-2.5 text-sm sm:text-base font-semibold">
            {watch.in_stock ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-slate-800">
                  In Stock at {settings.shop_name} •{" "}
                  <span className="text-[#0284A8]">
                    Order via WhatsApp Today
                  </span>
                </span>
              </>
            ) : (
              <span className="text-red-600">
                Currently Out of Stock — Message on WhatsApp to check restock
              </span>
            )}
          </div>

          {/* Color Variants */}
          {watch.colors && watch.colors.length > 0 && (
            <div className="mt-6">
              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-800 mb-3">
                Color / Finish:{" "}
                <span className="text-[#00A8C6]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {watch.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all ${
                      selectedColor === c.name
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-200 bg-white text-slate-800 hover:border-slate-400"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-white/60"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {watch.description && (
            <div className="mt-7">
              <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900 mb-2">
                About This Watch
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {watch.description}
              </p>
            </div>
          )}

          {/* Specifications Grid */}
          <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {[
              { label: "Brand", value: watch.brand },
              { label: "Category", value: watch.category },
              { label: "Dial Color", value: watch.dial_color },
              { label: "Strap Material", value: watch.strap_material },
              { label: "Water Resistance", value: watch.water_resistance },
              { label: "Warranty", value: watch.warranty },
            ].map((spec) => (
              <div
                key={spec.label}
                className="p-3.5 rounded-2xl border border-slate-200 bg-white"
              >
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  {spec.label}
                </p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {spec.value}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop Action Buttons */}
          <div className="hidden lg:flex items-center gap-3.5 mt-8">
            <button
              type="button"
              onClick={() => toggleWishlist(watch)}
              className="w-13 h-13 rounded-full border border-slate-300 flex items-center justify-center hover:border-slate-950 transition-colors shrink-0"
              aria-label="Toggle wishlist"
            >
              <Heart
                className={`w-5 h-5 ${
                  liked ? "fill-[#00A8C6] text-[#00A8C6]" : "text-slate-700"
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => addToBag(watch, selectedColor)}
              disabled={!watch.in_stock}
              className="flex-1 h-13 rounded-full border-2 border-slate-950 text-slate-950 font-bold text-base hover:bg-slate-950 hover:text-white disabled:opacity-40 inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              Add to Watch Bag
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-[1.35] h-13 rounded-full bg-[#00A8C6] hover:bg-[#0284A8] text-white font-extrabold text-base inline-flex items-center justify-center gap-2 shadow-md transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Order on WhatsApp
            </a>
          </div>

          {/* Trust note */}
          <div className="mt-6 flex flex-wrap gap-5 text-sm text-slate-500">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00A8C6]" />
              100% Authentic Box &amp; Warranty
            </span>
            <span className="inline-flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#00A8C6]" />
              Store Pickup &amp; Local Delivery
            </span>
          </div>
        </div>
      </div>

      {/* Related Watches */}
      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t border-slate-200">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-slate-950 mb-6">
            More From {watch.brand} &amp; Similar Styles
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
            {related.map((item) => (
              <WatchCard key={item.id} watch={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white border-t border-slate-200 px-3 py-3 flex items-center gap-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
        <button
          type="button"
          onClick={() => toggleWishlist(watch)}
          className="w-12 h-12 rounded-full border border-slate-300 flex items-center justify-center shrink-0"
          aria-label="Toggle wishlist"
        >
          <Heart
            className={`w-5 h-5 ${
              liked ? "fill-[#00A8C6] text-[#00A8C6]" : "text-slate-700"
            }`}
          />
        </button>
        <button
          type="button"
          onClick={() => addToBag(watch, selectedColor)}
          disabled={!watch.in_stock}
          className="flex-1 h-12 rounded-full border border-slate-900 text-slate-950 font-bold text-sm disabled:opacity-40"
        >
          Add to Bag
        </button>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-[1.35] h-12 rounded-full bg-[#00A8C6] hover:bg-[#0284A8] text-white font-extrabold text-sm inline-flex items-center justify-center gap-1.5 shadow-sm"
        >
          <MessageCircle className="w-4 h-4" />
          Order WhatsApp
        </a>
      </div>
    </div>
  );
}
