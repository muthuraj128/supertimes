"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  Check,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { WatchCard } from "@/components/WatchCard";
import { useStore } from "@/context/StoreContext";
import { DEFAULT_SETTINGS } from "@/lib/seed-data";
import type { PriceRangeConfig, Watch } from "@/types/watch";

interface InitialFilters {
  brand: string;
  category: string;
  gender: string;
  vibe: string;
  search: string;
  sort: string;
}

const SORT_OPTIONS = [
  { id: "featured", label: "Featured" },
  { id: "trending", label: "Trending First" },
  { id: "price_asc", label: "Price: Low to High" },
  { id: "price_desc", label: "Price: High to Low" },
  { id: "rating", label: "Top Rated" },
  { id: "newest", label: "Newest Arrivals" },
] as const;

interface FilterPanelProps {
  brands: string[];
  categories: string[];
  genders: string[];
  vibes: string[];
  priceRanges: PriceRangeConfig[];
  brand: string;
  setBrand: (val: string) => void;
  category: string;
  setCategory: (val: string) => void;
  gender: string;
  setGender: (val: string) => void;
  priceRangeId: string;
  setPriceRangeId: (val: string) => void;
  vibe: string;
  setVibe: (val: string) => void;
  inStockOnly: boolean;
  setInStockOnly: (val: boolean) => void;
  activeFilterCount: number;
  resetFilters: () => void;
}

function FilterPanel({
  brands,
  categories,
  genders,
  vibes,
  priceRanges,
  brand,
  setBrand,
  category,
  setCategory,
  gender,
  setGender,
  priceRangeId,
  setPriceRangeId,
  vibe,
  setVibe,
  inStockOnly,
  setInStockOnly,
  activeFilterCount,
  resetFilters,
}: FilterPanelProps) {
  return (
    <div className="space-y-6">
      {/* Brand */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
          Brand
        </h3>
        <div className="space-y-1.5">
          {["All", ...brands].map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBrand(b)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                brand === b
                  ? "bg-[#ECFAFD] text-[#0284A8] border border-cyan-200"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{b === "All" ? "All Brands" : b}</span>
              {brand === b && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
          Category
        </h3>
        <div className="flex flex-wrap gap-2">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                category === c
                  ? "bg-slate-950 text-white border-slate-950"
                  : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Style / Wearer */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
          Wearer / Style
        </h3>
        <div className="flex flex-wrap gap-2">
          {["All", ...genders].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                gender === g
                  ? "bg-slate-950 text-white border-slate-950"
                  : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
          Price Range
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setPriceRangeId("all")}
            className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
              priceRangeId === "all"
                ? "bg-[#ECFAFD] text-[#0284A8] font-bold"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span>All Prices</span>
            {priceRangeId === "all" && <Check className="w-4 h-4" />}
          </button>
          {priceRanges.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setPriceRangeId(r.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                priceRangeId === r.id
                  ? "bg-[#ECFAFD] text-[#0284A8] font-bold"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{r.label}</span>
              {priceRangeId === r.id && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* Vibe */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
          Vibe
        </h3>
        <div className="flex flex-wrap gap-2">
          {["All", ...vibes].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setVibe(v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                vibe === v
                  ? "bg-[#00A8C6] text-white border-[#00A8C6]"
                  : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Stock toggle */}
      <label className="flex items-center justify-between cursor-pointer pt-3 border-t border-slate-200">
        <span className="text-sm font-bold text-slate-800">In Stock Only</span>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="w-4 h-4 accent-[#00A8C6]"
        />
      </label>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-100"
        >
          <RotateCcw className="w-4 h-4" />
          Reset All Filters
        </button>
      )}
    </div>
  );
}

export function CatalogueClient({
  watches,
  initialFilters,
}: {
  watches: Watch[];
  initialFilters: InitialFilters;
}) {
  const { settings } = useStore();

  const brandNames = useMemo(
    () =>
      (settings.brands?.length ? settings.brands : DEFAULT_SETTINGS.brands).map(
        (b) => b.name
      ),
    [settings.brands]
  );

  const categoryNames = useMemo(
    () =>
      (
        settings.categories?.length
          ? settings.categories
          : DEFAULT_SETTINGS.categories
      ).map((c) => c.name),
    [settings.categories]
  );

  const genderNames = useMemo(
    () =>
      settings.genders?.length ? settings.genders : DEFAULT_SETTINGS.genders,
    [settings.genders]
  );

  const vibeNames = useMemo(
    () =>
      (settings.vibes?.length ? settings.vibes : DEFAULT_SETTINGS.vibes).map(
        (v) => v.name
      ),
    [settings.vibes]
  );

  const priceRanges = useMemo(
    () =>
      settings.price_ranges?.length
        ? settings.price_ranges
        : DEFAULT_SETTINGS.price_ranges,
    [settings.price_ranges]
  );

  const [brand, setBrand] = useState(initialFilters.brand || "All");
  const [category, setCategory] = useState(initialFilters.category || "All");
  const [gender, setGender] = useState(initialFilters.gender || "All");
  const [vibe, setVibe] = useState(initialFilters.vibe || "All");
  const [search, setSearch] = useState(initialFilters.search || "");
  const [priceRangeId, setPriceRangeId] = useState<string>("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState(initialFilters.sort || "featured");

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [mobileSortOpen, setMobileSortOpen] = useState(false);

  const filtered = useMemo(() => {
    const activeRange = priceRanges.find((r) => r.id === priceRangeId);

    const list = watches.filter((w) => {
      if (brand !== "All" && w.brand.toLowerCase() !== brand.toLowerCase()) {
        return false;
      }
      if (
        category !== "All" &&
        w.category.toLowerCase() !== category.toLowerCase()
      ) {
        return false;
      }
      if (gender !== "All" && w.gender.toLowerCase() !== gender.toLowerCase()) {
        return false;
      }
      if (vibe !== "All" && w.vibe.toLowerCase() !== vibe.toLowerCase()) {
        return false;
      }
      if (inStockOnly && !w.in_stock) {
        return false;
      }
      if (activeRange) {
        const min = activeRange.min ?? 0;
        const max = activeRange.max ?? Infinity;
        if (w.price < min || w.price > max) return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          w.title.toLowerCase().includes(q) ||
          w.brand.toLowerCase().includes(q) ||
          w.sku.toLowerCase().includes(q) ||
          w.category.toLowerCase().includes(q) ||
          w.dial_color.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sort) {
      case "price_asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort(
          (a, b) => b.rating - a.rating || b.reviews_count - a.reviews_count
        );
        break;
      case "trending":
        sorted.sort(
          (a, b) =>
            Number(b.is_trending) - Number(a.is_trending) ||
            b.reviews_count - a.reviews_count
        );
        break;
      case "newest":
        sorted.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
      case "featured":
      default:
        sorted.sort(
          (a, b) =>
            Number(b.is_featured) - Number(a.is_featured) ||
            Number(b.is_trending) - Number(a.is_trending)
        );
        break;
    }

    return sorted;
  }, [
    watches,
    brand,
    category,
    gender,
    vibe,
    search,
    priceRangeId,
    priceRanges,
    inStockOnly,
    sort,
  ]);

  const resetFilters = () => {
    setBrand("All");
    setCategory("All");
    setGender("All");
    setVibe("All");
    setSearch("");
    setPriceRangeId("all");
    setInStockOnly(false);
    setSort("featured");
  };

  const activeFilterCount = [
    brand !== "All",
    category !== "All",
    gender !== "All",
    vibe !== "All",
    priceRangeId !== "all",
    inStockOnly,
    Boolean(search.trim()),
  ].filter(Boolean).length;

  const headingTitle =
    brand !== "All"
      ? `${brand} Watches`
      : category !== "All"
      ? `${category} Watches`
      : vibe !== "All"
      ? `${vibe} Collection`
      : "All Watches";

  const filterPanelProps: FilterPanelProps = {
    brands: brandNames,
    categories: categoryNames,
    genders: genderNames,
    vibes: vibeNames,
    priceRanges,
    brand,
    setBrand,
    category,
    setCategory,
    gender,
    setGender,
    priceRangeId,
    setPriceRangeId,
    vibe,
    setVibe,
    inStockOnly,
    setInStockOnly,
    activeFilterCount,
    resetFilters,
  };

  return (
    <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-14">
      {/* Breadcrumb & Page Header */}
      <div className="flex items-center gap-1.5 text-sm text-slate-500 mb-3">
        <Link href="/" className="hover:text-[#00A8C6]">
          Home
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="font-semibold text-slate-900">Catalogue</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-950">
            {headingTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-500 mt-1">
            Showing{" "}
            <span className="font-bold text-slate-900">{filtered.length}</span>{" "}
            {filtered.length === 1 ? "timepiece" : "timepieces"} across{" "}
            {brandNames.join(", ")}
          </p>
        </div>

        {/* Search + Desktop Sort */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by model or SKU..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-full bg-slate-50 focus:bg-white focus:border-[#00A8C6] outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="hidden lg:block px-4 py-2.5 text-sm font-bold border border-slate-200 rounded-full bg-white text-slate-800 outline-none focus:border-[#00A8C6]"
            aria-label="Sort watches"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Brand & Category Quick-Switch Pills */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-5">
        {["All", ...brandNames].map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBrand(b)}
            className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider shrink-0 border transition-colors ${
              brand === b
                ? "bg-[#00A8C6] text-white border-[#00A8C6]"
                : "bg-white text-slate-800 border-slate-200 hover:border-slate-900"
            }`}
          >
            {b === "All" ? "All Brands" : b}
          </button>
        ))}
        <span className="h-5 w-px bg-slate-200 mx-1 shrink-0" />
        {categoryNames.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(category === c ? "All" : c)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold shrink-0 border transition-colors ${
              category === c
                ? "bg-slate-950 text-white border-slate-950"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Main Layout: Desktop Filter Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-2">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-32 rounded-2xl border border-slate-200 p-6 bg-white shadow-xs">
            <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-slate-200">
              <span className="text-sm font-extrabold uppercase tracking-wider text-slate-950 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#00A8C6]" />
                Filters
              </span>
              {activeFilterCount > 0 && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-50 text-[#0284A8]">
                  {activeFilterCount}
                </span>
              )}
            </div>
            <FilterPanel {...filterPanelProps} />
          </div>
        </aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 py-20 px-4 text-center">
              <p className="text-lg font-bold text-slate-900">
                No watches match these filters
              </p>
              <p className="text-sm text-slate-500 mt-1.5">
                Try clearing one or more filters to view more watches.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-6 py-3 rounded-full bg-[#00A8C6] hover:bg-[#0284A8] text-white text-sm font-bold uppercase tracking-wider transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-6">
              {filtered.map((watch) => (
                <WatchCard key={watch.id} watch={watch} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Sort / Filters Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] grid grid-cols-2 divide-x divide-slate-200">
        <button
          type="button"
          onClick={() => setMobileSortOpen(true)}
          className="py-3.5 flex items-center justify-center gap-2 text-sm font-bold text-slate-900"
        >
          <ArrowUpDown className="w-4 h-4" />
          Sort
        </button>
        <button
          type="button"
          onClick={() => setMobileFilterOpen(true)}
          className="py-3.5 flex items-center justify-center gap-2 text-sm font-bold text-slate-900"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-[#00A8C6] text-white text-xs flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile Sort Sheet */}
      {mobileSortOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileSortOpen(false)}
          />
          <div className="relative w-full bg-white rounded-t-2xl p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
              <span className="text-sm font-extrabold uppercase tracking-wider">
                Sort Watches
              </span>
              <button
                type="button"
                onClick={() => setMobileSortOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSort(opt.id);
                    setMobileSortOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold ${
                    sort === opt.id
                      ? "bg-[#ECFAFD] text-[#0284A8]"
                      : "text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  <span>{opt.label}</span>
                  {sort === opt.id && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Filter Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-full max-h-[85vh] bg-white rounded-t-2xl flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-extrabold uppercase tracking-wider">
                Filter Watches
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <FilterPanel {...filterPanelProps} />
            </div>
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3.5 rounded-full bg-[#00A8C6] text-white text-sm font-extrabold uppercase tracking-wider"
              >
                Show {filtered.length} Watches
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
