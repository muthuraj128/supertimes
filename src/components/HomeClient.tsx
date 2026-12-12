"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Play,
  ShieldCheck,
  Store,
} from "lucide-react";
import { WatchCard } from "@/components/WatchCard";
import { useStore } from "@/context/StoreContext";
import { DEFAULT_SETTINGS } from "@/lib/seed-data";
import { buildSingleWatchWhatsAppUrl, formatINR } from "@/lib/whatsapp";
import type { Watch } from "@/types/watch";

export function HomeClient({ watches }: { watches: Watch[] }) {
  const { settings } = useStore();
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const heroSlides =
    settings.hero_slides && settings.hero_slides.length > 0
      ? settings.hero_slides
      : DEFAULT_SETTINGS.hero_slides;

  const activeHeroIdx = heroIdx % Math.max(heroSlides.length, 1);

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    const id = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [heroPaused, heroSlides.length]);

  const brands =
    settings.brands && settings.brands.length > 0
      ? settings.brands
      : DEFAULT_SETTINGS.brands;

  const categories =
    settings.categories && settings.categories.length > 0
      ? settings.categories
      : DEFAULT_SETTINGS.categories;

  const vibes =
    settings.vibes && settings.vibes.length > 0
      ? settings.vibes
      : DEFAULT_SETTINGS.vibes;

  const trendingWatches = watches.filter((w) => w.is_trending).slice(0, 8);
  const displayTrending =
    trendingWatches.length > 0 ? trendingWatches : watches.slice(0, 8);

  const featuredWatches = watches.filter((w) => w.is_featured);
  const spotlightList =
    featuredWatches.length > 0 ? featuredWatches : watches.slice(0, 4);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  const currentSpotlight =
    spotlightList[spotlightIdx % Math.max(spotlightList.length, 1)];

  return (
    <div className="bg-white">
      {/* 1. FULL-WIDTH PHOTO SLIDER HERO */}
      <section
        className="relative w-full overflow-hidden border-b border-cyan-100 select-none"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${activeHeroIdx * 100}%)` }}
        >
          {heroSlides.map((slide, idx) => (
            <div
              key={`${slide.brand}-${idx}`}
              className={`relative w-full shrink-0 h-[360px] sm:h-[420px] lg:h-[470px] ${
                slide.darkText
                  ? "bg-gradient-to-r from-[#ECFAFD] via-white to-white"
                  : "bg-[#071018]"
              }`}
            >
              <img
                src={slide.image || "/images/banners/hero-fastrack.jpg"}
                alt={`${slide.brand} — ${slide.headline}`}
                className={
                  slide.darkText
                    ? "w-full h-full object-contain object-right p-4 sm:p-8 lg:pr-24"
                    : "w-full h-full object-cover object-right md:object-center"
                }
              />

              {/* Subtle gradient scrim for crisp readable text on left */}
              <div
                className={`absolute inset-0 ${
                  slide.darkText
                    ? "bg-gradient-to-r from-[#ECFAFD]/95 via-white/75 to-transparent"
                    : "bg-gradient-to-r from-[#071018]/92 via-[#071018]/60 to-transparent"
                }`}
              />

              {/* Slide Overlay Content */}
              <div className="absolute inset-0 flex items-center">
                <div className="w-full max-w-[1160px] mx-auto px-14 sm:px-16 lg:px-16">
                  <div className="max-w-2xl">
                    <span
                      className={`inline-block font-brand text-xs sm:text-sm font-extrabold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-4 ${
                        slide.darkText
                          ? "bg-[#00A8C6] text-white"
                          : "bg-[#5CE1E6]/15 text-[#5CE1E6] border border-[#5CE1E6]/40"
                      }`}
                    >
                      {slide.brand} at {settings.shop_name}
                    </span>

                    <h1
                      className={`font-brand text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight leading-tight ${
                        slide.darkText ? "text-slate-950" : "text-white"
                      }`}
                    >
                      {slide.headline}
                    </h1>

                    <p
                      className={`mt-3 text-sm sm:text-base font-medium ${
                        slide.darkText ? "text-slate-700" : "text-slate-200"
                      }`}
                    >
                      {slide.tagline}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <Link
                        href={slide.ctaHref || "/catalogue"}
                        className="inline-flex items-center gap-2 bg-[#00A8C6] hover:bg-[#0284A8] text-white font-brand text-xs sm:text-sm font-bold uppercase tracking-wider px-7 py-3.5 rounded-full shadow-lg transition-colors"
                      >
                        {slide.ctaLabel || "Shop Now"}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href="/catalogue"
                        className={`inline-flex items-center gap-2 font-brand text-xs sm:text-sm font-bold uppercase tracking-wider px-6 py-3.5 rounded-full border transition-colors ${
                          slide.darkText
                            ? "border-slate-900 text-slate-950 hover:bg-slate-950 hover:text-white"
                            : "border-white/50 text-white hover:bg-white hover:text-slate-950"
                        }`}
                      >
                        All Watches
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Left / Right Slide Controls */}
        {heroSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setHeroIdx(
                  (prev) => (prev - 1 + heroSlides.length) % heroSlides.length
                )
              }
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/85 hover:bg-white text-slate-950 shadow-lg flex items-center justify-center transition-all z-10"
              aria-label="Previous hero photo slide"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <button
              type="button"
              onClick={() =>
                setHeroIdx((prev) => (prev + 1) % heroSlides.length)
              }
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/85 hover:bg-white text-slate-950 shadow-lg flex items-center justify-center transition-all z-10"
              aria-label="Next hero photo slide"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <div className="absolute bottom-4 sm:bottom-6 inset-x-0 z-10 flex items-center justify-center gap-2.5 px-4">
              {heroSlides.map((s, idx) => (
                <button
                  key={`${s.brand}-${idx}`}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  className={`h-2.5 rounded-full transition-all shadow-sm ${
                    idx === activeHeroIdx
                      ? "w-10 bg-[#00A8C6]"
                      : "w-2.5 bg-white/75 hover:bg-white"
                  }`}
                  aria-label={`Show ${s.brand} photo slide`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* 2. BRAND SECTION BELOW HERO WITH LOGOS */}
      <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-slate-950">
              Our Brands
            </h2>
            <div className="w-16 h-1 bg-[#00A8C6] mt-2 rounded-full" />
          </div>
          <Link
            href="/catalogue"
            className="text-sm sm:text-base font-bold text-[#00A8C6] hover:text-[#0284A8] flex items-center gap-1"
          >
            Explore All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4 lg:gap-5">
          {brands.map((brand) => {
            const count = watches.filter(
              (w) => w.brand.toLowerCase() === brand.name.toLowerCase()
            ).length;
            return (
              <Link
                key={brand.name}
                href={`/catalogue?brand=${encodeURIComponent(brand.name)}`}
                className="group rounded-2xl border border-slate-200 bg-white hover:border-[#00A8C6] hover:shadow-lg p-5 flex flex-col justify-between transition-all"
              >
                <div className="h-28 sm:h-32 rounded-xl bg-[#F8FCFD] border border-slate-100 flex items-center justify-center p-3 sm:p-4 overflow-hidden">
                  {brand.logo ? (
                    <img
                      src={brand.logo}
                      alt={`${brand.name} logo`}
                      className="h-full w-full max-h-24 sm:max-h-28 object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="font-brand text-2xl sm:text-3xl font-black tracking-widest uppercase text-slate-950 group-hover:text-[#00A8C6] transition-colors">
                      {brand.name}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-extrabold text-slate-950 truncate">
                      {brand.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {brand.tagline || `${count} Watches Available`}
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-[#00A8C6] bg-[#ECFAFD] px-2.5 py-1 rounded-full">
                    {count}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. CATEGORIES GRID */}
      <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-slate-950">
              Watch Categories
            </h2>
            <div className="w-16 h-1 bg-[#00A8C6] mt-2 rounded-full" />
          </div>
          <Link
            href="/catalogue"
            className="text-sm sm:text-base font-bold text-[#00A8C6] hover:text-[#0284A8] flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/catalogue?category=${encodeURIComponent(cat.name)}`}
              className="group relative aspect-[4/4.6] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all"
            >
              <img
                src={cat.image || "/images/banners/cat-analog.webp"}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-5 inset-x-4 text-center">
                {cat.subtitle && (
                  <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#5CE1E6]">
                    {cat.subtitle}
                  </p>
                )}
                <span className="block text-base sm:text-lg lg:text-xl font-extrabold uppercase tracking-wide text-white mt-0.5">
                  {cat.name} Watches
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. BLACK MARQUEE TICKER */}
      <div className="bg-[#0B1117] text-white py-3.5 overflow-hidden border-y border-slate-800">
        <div className="animate-marquee whitespace-nowrap text-sm font-bold tracking-[0.18em] uppercase">
          <span className="mx-6">{settings.marquee_text}</span>
          <span className="mx-6 text-[#5CE1E6]">•</span>
          <span className="mx-6">{settings.marquee_text}</span>
          <span className="mx-6 text-[#5CE1E6]">•</span>
          <span className="mx-6">{settings.marquee_text}</span>
          <span className="mx-6 text-[#5CE1E6]">•</span>
          <span className="mx-6">{settings.marquee_text}</span>
        </div>
      </div>

      {/* 5. TRENDING WATCHES GRID */}
      <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-slate-950">
              Trending Timepieces
            </h2>
            <div className="w-16 h-1 bg-[#00A8C6] mt-2 rounded-full" />
          </div>
          <Link
            href="/catalogue?sort=trending"
            className="text-sm sm:text-base font-bold text-[#00A8C6] hover:text-[#0284A8] flex items-center gap-1"
          >
            See All Trending <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {displayTrending.map((watch) => (
            <WatchCard key={watch.id} watch={watch} />
          ))}
        </div>
      </section>

      {/* 6. FEATURED SPOTLIGHT CAROUSEL */}
      {currentSpotlight && (
        <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 lg:p-12 flex flex-col md:flex-row items-center gap-8 lg:gap-12 shadow-sm">
            <button
              type="button"
              onClick={() =>
                setSpotlightIdx(
                  (prev) =>
                    (prev - 1 + spotlightList.length) % spotlightList.length
                )
              }
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center shadow-sm z-10"
              aria-label="Previous spotlight watch"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() =>
                setSpotlightIdx((prev) => (prev + 1) % spotlightList.length)
              }
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center shadow-sm z-10"
              aria-label="Next spotlight watch"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="md:w-5/12 flex justify-center">
              <div className="w-60 h-60 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-full overflow-hidden ring-8 ring-cyan-50 shadow-xl bg-slate-100">
                <img
                  src={currentSpotlight.images[0]}
                  alt={currentSpotlight.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="md:w-7/12 text-center md:text-left px-4 md:px-0">
              <span className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#00A8C6]">
                Featured Spotlight • {currentSpotlight.brand}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-2 leading-tight">
                {currentSpotlight.title}
              </h3>
              <p className="text-base text-slate-600 mt-3 line-clamp-3 leading-relaxed">
                {currentSpotlight.description}
              </p>
              <div className="mt-5 flex items-baseline justify-center md:justify-start gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                  {formatINR(currentSpotlight.price)}
                </span>
                {currentSpotlight.mrp > currentSpotlight.price && (
                  <span className="text-base sm:text-lg text-slate-400 line-through">
                    {formatINR(currentSpotlight.mrp)}
                  </span>
                )}
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <Link
                  href={`/watch/${currentSpotlight.id}`}
                  className="px-6 py-3 rounded-full bg-slate-950 text-white text-sm font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors"
                >
                  View Details
                </Link>
                <a
                  href={buildSingleWatchWhatsAppUrl(
                    settings.whatsapp_number,
                    currentSpotlight
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#00A8C6] hover:bg-[#0284A8] text-white text-sm font-bold uppercase tracking-wider transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Order on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. SHOP YOUR VIBE */}
      <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-slate-950">
            Shop Your Vibe
          </h2>
          <div className="w-16 h-1 bg-[#00A8C6] mt-2 rounded-full" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {vibes.map((vibe) => (
            <Link
              key={vibe.name}
              href={`/catalogue?vibe=${encodeURIComponent(vibe.name)}`}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all"
            >
              <img
                src={vibe.image || "/images/banners/vibe-casual.webp"}
                alt={vibe.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 bg-[#0B1117]/90 px-4 py-3.5 flex items-center justify-between text-white">
                <span className="text-sm sm:text-base font-extrabold uppercase tracking-wider">
                  {vibe.name}
                </span>
                <Play className="w-4 h-4 fill-[#5CE1E6] text-[#5CE1E6] group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. WHY SUPERTIMES TRUST STRIP */}
      <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-3xl bg-[#ECFAFD] border border-cyan-200/80 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-[#00A8C6] border border-cyan-100 flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-950">
                100% Authorized Brands
              </h3>
              <p className="text-sm sm:text-base text-slate-600 mt-1">
                Official {brands.map((b) => b.name).join(", ")} watches with stamped brand warranty cards.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-[#00A8C6] border border-cyan-100 flex items-center justify-center shrink-0 shadow-xs">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-950">
                Direct WhatsApp Ordering
              </h3>
              <p className="text-sm sm:text-base text-slate-600 mt-1">
                No checkout friction — send your selected watch or bag straight to our store desk.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-[#00A8C6] border border-cyan-100 flex items-center justify-center shrink-0 shadow-xs">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-950">
                Same-Day Store Pickup
              </h3>
              <p className="text-sm sm:text-base text-slate-600 mt-1">
                Reserve on WhatsApp and pick up in-store or request fast local delivery.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
