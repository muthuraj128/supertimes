"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Heart,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { SuperTimesLogo } from "@/components/SuperTimesLogo";
import { useStore } from "@/context/StoreContext";
import { formatINR, sanitizeWhatsAppNumber } from "@/lib/whatsapp";
import type { Watch } from "@/types/watch";

export function Navbar() {
  const router = useRouter();
  const {
    settings,
    bag,
    wishlist,
    setBagOpen,
    setWishlistOpen,
    searchOpen,
    setSearchOpen,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Watch[]>([]);
  const [searching, setSearching] = useState(false);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const cleanWa = sanitizeWhatsAppNumber(settings.whatsapp_number);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/watches?search=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = (await res.json()) as { watches: Watch[] };
          setSearchResults(data.watches.slice(0, 6));
        }
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const visibleSearchResults = searchQuery.trim() ? searchResults : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    router.push(
      searchQuery.trim()
        ? `/catalogue?search=${encodeURIComponent(searchQuery.trim())}`
        : "/catalogue"
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
        {/* Top Cyan Announcement Bar */}
        <div className="bg-[#00A8C6] text-white text-xs sm:text-sm py-1.5 px-4">
          <div className="w-full max-w-[1600px] mx-auto lg:px-6 xl:px-10 flex items-center justify-between gap-4">
            <p className="truncate font-semibold tracking-wide mx-auto lg:mx-0">
              {settings.promo_banner_text}
            </p>
            <div className="hidden lg:flex items-center gap-5 shrink-0">
              <Link
                href="/catalogue"
                className="font-bold underline underline-offset-4 hover:text-cyan-100 inline-flex items-center gap-1"
              >
                Explore Offers <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                  "Hello SuperTimes! I'd like help choosing a watch."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-3 py-0.5 rounded-full text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Desk
              </a>
            </div>
          </div>
        </div>

        {/* Main Header */}
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 h-16 lg:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1.5 text-slate-900 hover:bg-slate-100 rounded-full border border-slate-200"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/" aria-label="SuperTimes Home">
              <SuperTimesLogo
                size={44}
                shopName={settings.shop_name || "SUPERTIMES"}
              />
            </Link>
          </div>

          {/* Desktop Navigation (Admin removed from public navbar) */}
          <nav className="hidden lg:flex items-center gap-8 xl:gap-10 text-base font-semibold text-slate-800">
            <Link href="/" className="hover:text-[#00A8C6] transition-colors">
              Home
            </Link>
            <Link
              href="/catalogue"
              className="hover:text-[#00A8C6] transition-colors"
            >
              Catalogue
            </Link>
            <Link
              href="/catalogue?brand=Titan"
              className="hover:text-[#00A8C6] transition-colors"
            >
              Titan
            </Link>
            <Link
              href="/catalogue?brand=Sonata"
              className="hover:text-[#00A8C6] transition-colors"
            >
              Sonata
            </Link>
            <Link
              href="/catalogue?brand=Fastrack"
              className="hover:text-[#00A8C6] transition-colors"
            >
              Fastrack
            </Link>
            <Link
              href="/catalogue?category=Smart"
              className="hover:text-[#00A8C6] transition-colors"
            >
              Smart Watches
            </Link>
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 lg:px-4 py-2 text-slate-700 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full transition-colors text-sm sm:text-base"
              aria-label="Search watches"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden xl:inline text-sm text-slate-500">
                Search watches...
              </span>
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              className="relative p-2.5 text-slate-800 hover:bg-cyan-50 border border-slate-200 rounded-full transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#00A8C6] text-white text-xs font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="relative inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 bg-slate-950 hover:bg-[#00A8C6] text-white rounded-full transition-colors text-sm sm:text-base font-bold"
              aria-label="Watch Bag"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Bag</span>
              {bagCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#5CE1E6] text-slate-950 text-xs font-extrabold leading-none">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Store / WhatsApp Availability Strip */}
        <div className="bg-[#ECFAFD] border-t border-cyan-100">
          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-1.5 flex items-center justify-center gap-2.5 text-xs sm:text-sm text-slate-800">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#00A8C6] text-white shrink-0">
              <MapPin className="w-3 h-3" />
            </span>
            <span className="truncate font-medium">
              {settings.store_address} • Order directly on WhatsApp
            </span>
            <a
              href={`https://wa.me/${cleanWa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#0284A8] hover:underline shrink-0"
            >
              Chat Now <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col justify-between p-5 shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <SuperTimesLogo
                  size={38}
                  shopName={settings.shop_name || "SUPERTIMES"}
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-slate-100"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
                  Shop By Brand
                </p>
                {[
                  { label: "All Watches", href: "/catalogue" },
                  { label: "Titan Collection", href: "/catalogue?brand=Titan" },
                  { label: "Sonata Collection", href: "/catalogue?brand=Sonata" },
                  {
                    label: "Fastrack Collection",
                    href: "/catalogue?brand=Fastrack",
                  },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-3 rounded-xl text-base font-semibold text-slate-900 hover:bg-cyan-50 hover:text-[#0284A8]"
                  >
                    {item.label}
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </Link>
                ))}

                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 pt-4 mb-2">
                  Categories
                </p>
                {[
                  { label: "Analog Watches", href: "/catalogue?category=Analog" },
                  { label: "Smart Watches", href: "/catalogue?category=Smart" },
                  {
                    label: "Chronographs",
                    href: "/catalogue?category=Chronograph",
                  },
                  {
                    label: "Digital Watches",
                    href: "/catalogue?category=Digital",
                  },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <a
                href={`https://wa.me/${cleanWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#00A8C6] hover:bg-[#0284A8] text-white font-bold text-base py-3 rounded-full transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Order via WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 px-4 py-4 border-b border-slate-200"
            >
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Titan, Sonata, Fastrack, SKU, dial color..."
                className="w-full text-base outline-none text-slate-900 placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100"
                aria-label="Close search"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </form>

            <div className="max-h-96 overflow-y-auto p-4">
              {!searchQuery.trim() ? (
                <div className="py-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    Popular Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Titan Edge",
                      "Fastrack Hype",
                      "Sonata Poze",
                      "Smart",
                      "Green Dial",
                      "Gold",
                    ].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSearchQuery(term)}
                        className="px-3.5 py-2 rounded-full text-sm font-semibold bg-slate-100 hover:bg-cyan-50 hover:text-[#0284A8] text-slate-800 transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : searching ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  Searching catalogue...
                </p>
              ) : visibleSearchResults.length === 0 ? (
                <p className="text-base text-slate-500 py-6 text-center">
                  No watches matched &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {visibleSearchResults.map((w) => (
                    <Link
                      key={w.id}
                      href={`/watch/${w.id}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3.5 p-3 hover:bg-slate-50 rounded-xl transition-colors"
                    >
                      <img
                        src={
                          w.images[0] ||
                          "/images/watches/fastrack-stunners-blue.webp"
                        }
                        alt={w.title}
                        className="w-14 h-14 rounded-lg object-cover bg-slate-100 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-wide text-[#00A8C6]">
                          {w.brand} • {w.sku}
                        </p>
                        <p className="text-base font-semibold text-slate-900 truncate">
                          {w.title}
                        </p>
                      </div>
                      <span className="text-base font-bold text-slate-950 shrink-0">
                        {formatINR(w.price)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
