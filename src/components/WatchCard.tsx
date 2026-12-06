"use client";

import React from "react";
import Link from "next/link";
import { Heart, MessageCircle, ShoppingBag, Star } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  buildSingleWatchWhatsAppUrl,
  formatINR,
  getDiscountPercent,
} from "@/lib/whatsapp";
import type { Watch } from "@/types/watch";

export function WatchCard({ watch }: { watch: Watch }) {
  const { settings, addToBag, toggleWishlist, isWishlisted } = useStore();
  const liked = isWishlisted(watch.id);
  const discount = getDiscountPercent(watch.price, watch.mrp);
  const waUrl = buildSingleWatchWhatsAppUrl(settings.whatsapp_number, watch);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col h-full hover:shadow-xl hover:border-cyan-200 transition-all duration-200">
      {/* Image Container */}
      <div className="relative aspect-[4/4] bg-slate-100 overflow-hidden">
        <Link href={`/watch/${watch.id}`} className="block w-full h-full">
          <img
            src={
              watch.images[0] || "/images/watches/fastrack-stunners-blue.webp"
            }
            alt={watch.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Top-left badge */}
        {watch.badge && (
          <span className="absolute top-3 left-0 bg-[#00A8C6] text-white text-xs sm:text-sm font-bold uppercase tracking-wider px-3.5 py-1 rounded-r-full shadow-sm">
            {watch.badge}
          </span>
        )}

        {/* Out of stock overlay */}
        {!watch.in_stock && (
          <span className="absolute top-3 left-3 bg-slate-900/90 text-white text-xs sm:text-sm font-bold uppercase px-3 py-1 rounded-md">
            Out of Stock
          </span>
        )}

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(watch)}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
          aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
        >
          <Heart
            className={`w-5 h-5 ${liked ? "fill-[#00A8C6] text-[#00A8C6]" : "text-slate-700"
              }`}
          />
        </button>

        {/* Bottom-right Rating Pill */}
        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900">
          <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
          <span>{watch.rating.toFixed(1)}</span>
          <span className="text-slate-500 font-medium">
            ({watch.reviews_count})
          </span>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#00A8C6]">
              {watch.brand}
            </span>
            <span className="text-xs sm:text-sm font-medium text-slate-400 truncate">
              {watch.sku}
            </span>
          </div>

          <Link
            href={`/watch/${watch.id}`}
            className="block text-base sm:text-[17px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[3rem] hover:text-[#00A8C6] transition-colors"
          >
            {watch.title}
          </Link>

          <p className="text-sm text-slate-500 mt-1">
            {watch.gender} Watch • {watch.category}
          </p>
        </div>

        <div className="mt-auto">
          {/* Price Row */}
          <div className="flex items-baseline flex-wrap gap-2">
            <span className="text-lg sm:text-xl font-extrabold text-slate-950">
              {formatINR(watch.price)}
            </span>
            {watch.mrp > watch.price && (
              <span className="text-sm text-slate-400 line-through">
                {formatINR(watch.mrp)}
              </span>
            )}
            {discount > 0 && (
              <span className="text-sm font-bold text-[#00A8C6]">
                {discount}% off
              </span>
            )}
          </div>

          {/* Color Swatch Preview */}
          {watch.colors && watch.colors.length > 0 && (
            <div className="mt-2.5 flex items-center gap-2">
              <div className="flex items-center -space-x-1">
                {watch.colors.slice(0, 3).map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className="w-4 h-4 rounded-full border border-white ring-1 ring-slate-200"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
              <span className="text-xs sm:text-sm text-slate-500 font-medium truncate">
                {watch.colors.length > 1
                  ? `${watch.colors.length} Colors`
                  : watch.colors[0].name}
              </span>
            </div>
          )}

          {/* Direct Actions */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => addToBag(watch)}
              disabled={!watch.in_stock}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-300 text-sm font-bold text-slate-800 hover:border-slate-950 hover:bg-slate-950 hover:text-white disabled:opacity-40 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              Bag
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-[1.35] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#00A8C6] hover:bg-[#0284A8] text-white text-sm font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
