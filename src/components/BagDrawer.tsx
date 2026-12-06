"use client";

import React from "react";
import Link from "next/link";
import {
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  buildBagWhatsAppUrl,
  buildSingleWatchWhatsAppUrl,
  formatINR,
} from "@/lib/whatsapp";

export function BagDrawer() {
  const {
    settings,
    bag,
    wishlist,
    bagOpen,
    setBagOpen,
    wishlistOpen,
    setWishlistOpen,
    updateBagQuantity,
    removeFromBag,
    clearBag,
    addToBag,
    toggleWishlist,
  } = useStore();

  const isOpen = bagOpen || wishlistOpen;
  const activeTab = wishlistOpen && !bagOpen ? "wishlist" : "bag";

  if (!isOpen) return null;

  const closeAll = () => {
    setBagOpen(false);
    setWishlistOpen(false);
  };

  const total = bag.reduce(
    (sum, item) => sum + item.watch.price * item.quantity,
    0
  );
  const bagWhatsAppUrl = buildBagWhatsAppUrl(settings.whatsapp_number, bag);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={closeAll}
      />
      <div className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Drawer Header + Tabs */}
        <div className="px-5 pt-5 pb-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBagOpen(true);
                setWishlistOpen(false);
              }}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors ${
                activeTab === "bag"
                  ? "bg-slate-950 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              Watch Bag ({bag.reduce((s, i) => s + i.quantity, 0)})
            </button>
            <button
              type="button"
              onClick={() => {
                setWishlistOpen(true);
                setBagOpen(false);
              }}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors ${
                activeTab === "wishlist"
                  ? "bg-[#00A8C6] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Heart className="w-4 h-4" />
              Wishlist ({wishlist.length})
            </button>
          </div>
          <button
            type="button"
            onClick={closeAll}
            className="p-2 rounded-full hover:bg-slate-100"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === "bag" ? (
            bag.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-cyan-50 text-[#00A8C6] flex items-center justify-center mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Your Watch Bag is empty
                </h3>
                <p className="text-sm text-slate-500 mt-1.5 max-w-xs">
                  Add one or more watches to send a single combined WhatsApp order inquiry to SuperTimes.
                </p>
                <Link
                  href="/catalogue"
                  onClick={closeAll}
                  className="mt-5 px-6 py-3 rounded-full bg-[#00A8C6] hover:bg-[#0284A8] text-white text-sm font-bold uppercase tracking-wider transition-colors"
                >
                  Browse Catalogue
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {bag.map((item) => (
                  <div
                    key={`${item.watch.id}-${item.selectedColor || ""}`}
                    className="flex gap-3.5 p-3.5 rounded-2xl border border-slate-200 bg-white"
                  >
                    <Link
                      href={`/watch/${item.watch.id}`}
                      onClick={closeAll}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0"
                    >
                      <img
                        src={
                          item.watch.images[0] ||
                          "/images/watches/fastrack-stunners-blue.webp"
                        }
                        alt={item.watch.title}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-[#00A8C6]">
                            {item.watch.brand}
                          </span>
                          <Link
                            href={`/watch/${item.watch.id}`}
                            onClick={closeAll}
                            className="block text-sm font-bold text-slate-900 line-clamp-2 hover:underline"
                          >
                            {item.watch.title}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromBag(item.watch.id, item.selectedColor)
                          }
                          className="text-slate-400 hover:text-red-600 p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        SKU: {item.watch.sku}
                        {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg">
                          <button
                            type="button"
                            onClick={() =>
                              updateBagQuantity(
                                item.watch.id,
                                item.quantity - 1,
                                item.selectedColor
                              )
                            }
                            className="p-1.5 text-slate-700 hover:bg-slate-100"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateBagQuantity(
                                item.watch.id,
                                item.quantity + 1,
                                item.selectedColor
                              )
                            }
                            className="p-1.5 text-slate-700 hover:bg-slate-100"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-base font-bold text-slate-950">
                          {formatINR(item.watch.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : wishlist.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-cyan-50 text-[#00A8C6] flex items-center justify-center mb-4">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                No saved watches yet
              </h3>
              <p className="text-sm text-slate-500 mt-1.5 max-w-xs">
                Tap the heart icon on any Titan, Sonata, or Fastrack watch to save it here.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {wishlist.map((watch) => (
                <div
                  key={watch.id}
                  className="flex gap-3.5 p-3.5 rounded-2xl border border-slate-200"
                >
                  <Link
                    href={`/watch/${watch.id}`}
                    onClick={closeAll}
                    className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0"
                  >
                    <img
                      src={
                        watch.images[0] ||
                        "/images/watches/fastrack-stunners-blue.webp"
                      }
                      alt={watch.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold uppercase text-[#00A8C6]">
                          {watch.brand}
                        </span>
                        <Link
                          href={`/watch/${watch.id}`}
                          onClick={closeAll}
                          className="block text-sm font-bold text-slate-900 line-clamp-2"
                        >
                          {watch.title}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(watch)}
                        className="text-slate-400 hover:text-red-500 p-1"
                        aria-label="Remove from wishlist"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-base font-bold text-slate-950 mt-1">
                      {formatINR(watch.price)}
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => addToBag(watch)}
                        className="flex-1 text-xs font-bold py-2 px-3 rounded-xl border border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white transition-colors"
                      >
                        Add to Bag
                      </button>
                      <a
                        href={buildSingleWatchWhatsAppUrl(
                          settings.whatsapp_number,
                          watch
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-xs font-bold py-2 px-3 rounded-xl bg-[#00A8C6] text-white text-center hover:bg-[#0284A8] transition-colors"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bag Footer */}
        {activeTab === "bag" && bag.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600 font-semibold">
                Estimated Total
              </span>
              <span className="text-xl font-extrabold text-slate-950">
                {formatINR(total)}
              </span>
            </div>
            <a
              href={bagWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#00A8C6] hover:bg-[#0284A8] text-white font-bold text-sm py-3.5 rounded-full shadow-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order All via WhatsApp
            </a>
            <button
              type="button"
              onClick={clearBag}
              className="w-full text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-900 py-1"
            >
              Clear Watch Bag
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
