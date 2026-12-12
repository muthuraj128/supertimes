"use client";

import React, { useState } from "react";
import {
  ImagePlus,
  Layers,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  BrandConfig,
  CategoryConfig,
  HeroSlideConfig,
  PriceRangeConfig,
  StoreSettings,
  VibeConfig,
} from "@/types/watch";

interface AdminContentManagerProps {
  settings: StoreSettings;
  setSettings: React.Dispatch<React.SetStateAction<StoreSettings>>;
  onSave: (patch: Partial<StoreSettings>) => Promise<void>;
  saving: boolean;
}

export function AdminContentManager({
  settings,
  setSettings,
  onSave,
  saving,
}: AdminContentManagerProps) {
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  // Add brand state
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandTagline, setNewBrandTagline] = useState("");
  const [newBrandLogo, setNewBrandLogo] = useState("");
  const [newBrandNav, setNewBrandNav] = useState(true);

  // Add category state
  const [newCatName, setNewCatName] = useState("");
  const [newCatSubtitle, setNewCatSubtitle] = useState("");
  const [newCatImage, setNewCatImage] = useState("");

  // Add vibe state
  const [newVibeName, setNewVibeName] = useState("");
  const [newVibeImage, setNewVibeImage] = useState("");

  // Add gender/style state
  const [newGender, setNewGender] = useState("");

  // Add price range state
  const [newPriceLabel, setNewPriceLabel] = useState("");
  const [newPriceMin, setNewPriceMin] = useState("0");
  const [newPriceMax, setNewPriceMax] = useState("");

  // Add hero slide state
  const [newSlideBrand, setNewSlideBrand] = useState("");
  const [newSlideHeadline, setNewSlideHeadline] = useState("");
  const [newSlideTagline, setNewSlideTagline] = useState("");
  const [newSlideCta, setNewSlideCta] = useState("Shop Now");
  const [newSlideHref, setNewSlideHref] = useState("/catalogue");
  const [newSlideImage, setNewSlideImage] = useState("");
  const [newSlideDarkText, setNewSlideDarkText] = useState(false);

  const uploadSingleImage = async (
    file: File,
    key: string,
    onUrl: (url: string) => void
  ) => {
    setUploadingKey(key);
    setUploadErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadErr(data.error || "Image upload failed");
        return;
      }
      onUrl(data.url);
    } catch {
      setUploadErr("Upload failed");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleAddBrand = () => {
    const name = newBrandName.trim();
    if (!name) return;
    if (
      settings.brands.some((b) => b.name.toLowerCase() === name.toLowerCase())
    ) {
      setUploadErr(`Brand "${name}" already exists.`);
      return;
    }
    const next: BrandConfig = {
      name,
      tagline: newBrandTagline.trim() || `${name} Collection`,
      logo: newBrandLogo.trim() || undefined,
      showInNav: newBrandNav,
    };
    setSettings((prev) => ({ ...prev, brands: [...prev.brands, next] }));
    setNewBrandName("");
    setNewBrandTagline("");
    setNewBrandLogo("");
    setNewBrandNav(true);
    setUploadErr(null);
  };

  const handleAddCategory = () => {
    const name = newCatName.trim();
    if (!name) return;
    if (
      settings.categories.some(
        (c) => c.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      return;
    }
    const next: CategoryConfig = {
      name,
      subtitle: newCatSubtitle.trim() || undefined,
      image: newCatImage.trim() || "/images/banners/cat-analog.webp",
    };
    setSettings((prev) => ({
      ...prev,
      categories: [...prev.categories, next],
    }));
    setNewCatName("");
    setNewCatSubtitle("");
    setNewCatImage("");
  };

  const handleAddVibe = () => {
    const name = newVibeName.trim();
    if (!name) return;
    if (
      settings.vibes.some((v) => v.name.toLowerCase() === name.toLowerCase())
    ) {
      return;
    }
    const next: VibeConfig = {
      name,
      image: newVibeImage.trim() || "/images/banners/vibe-casual.webp",
    };
    setSettings((prev) => ({ ...prev, vibes: [...prev.vibes, next] }));
    setNewVibeName("");
    setNewVibeImage("");
  };

  const handleAddGender = () => {
    const val = newGender.trim();
    if (!val) return;
    if (settings.genders.some((g) => g.toLowerCase() === val.toLowerCase())) {
      return;
    }
    setSettings((prev) => ({ ...prev, genders: [...prev.genders, val] }));
    setNewGender("");
  };

  const handleAddPriceRange = () => {
    const label = newPriceLabel.trim();
    if (!label) return;
    const min = Number(newPriceMin) || 0;
    const max = newPriceMax.trim() ? Number(newPriceMax) : null;
    const next: PriceRangeConfig = {
      id: `pr-${Date.now()}`,
      label,
      min,
      max,
    };
    setSettings((prev) => ({
      ...prev,
      price_ranges: [...prev.price_ranges, next],
    }));
    setNewPriceLabel("");
    setNewPriceMin("0");
    setNewPriceMax("");
  };

  const handleAddHeroSlide = () => {
    const brand = newSlideBrand.trim();
    const headline = newSlideHeadline.trim();
    if (!brand || !headline) return;
    const next: HeroSlideConfig = {
      brand: brand.toUpperCase(),
      headline,
      tagline: newSlideTagline.trim(),
      ctaLabel: newSlideCta.trim() || `Shop ${brand}`,
      ctaHref:
        newSlideHref.trim() || `/catalogue?brand=${encodeURIComponent(brand)}`,
      image: newSlideImage.trim() || "/images/banners/hero-fastrack.jpg",
      darkText: newSlideDarkText,
    };
    setSettings((prev) => ({
      ...prev,
      hero_slides: [...prev.hero_slides, next],
    }));
    setNewSlideBrand("");
    setNewSlideHeadline("");
    setNewSlideTagline("");
    setNewSlideCta("Shop Now");
    setNewSlideHref("/catalogue");
    setNewSlideImage("");
    setNewSlideDarkText(false);
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      brands: settings.brands,
      categories: settings.categories,
      vibes: settings.vibes,
      genders: settings.genders,
      price_ranges: settings.price_ranges,
      hero_slides: settings.hero_slides,
    });
  };

  return (
    <form onSubmit={handleSaveAll} className="mt-6 space-y-8">
      {uploadErr && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700">
          {uploadErr}
        </div>
      )}

      {/* 1. BRANDS & LOGOS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-950 flex items-center gap-2">
              <Tag className="w-5 h-5 text-[#00A8C6]" />
              Brands &amp; Logos
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Brands added here appear automatically in the Navbar, Home Brand section, Catalogue filters, Footer, and Watch form.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settings.brands.map((brand, idx) => (
            <div
              key={`${brand.name}-${idx}`}
              className="rounded-xl border border-slate-200 p-4 flex flex-col gap-3 bg-slate-50/50"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-20 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center px-2 shrink-0 overflow-hidden">
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        className="max-h-9 w-auto object-contain"
                      />
                    ) : (
                      <span className="font-brand text-xs font-black uppercase">
                        {brand.name}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-950 truncate">
                      {brand.name}
                    </p>
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer mt-0.5">
                      <input
                        type="checkbox"
                        checked={brand.showInNav !== false}
                        onChange={(e) => {
                          const updated = [...settings.brands];
                          updated[idx] = {
                            ...brand,
                            showInNav: e.target.checked,
                          };
                          setSettings((prev) => ({ ...prev, brands: updated }));
                        }}
                        className="accent-[#00A8C6]"
                      />
                      Show in Navbar
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      brands: prev.brands.filter((_, i) => i !== idx),
                    }))
                  }
                  className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                  aria-label={`Remove ${brand.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={brand.tagline || ""}
                  onChange={(e) => {
                    const updated = [...settings.brands];
                    updated[idx] = { ...brand, tagline: e.target.value };
                    setSettings((prev) => ({ ...prev, brands: updated }));
                  }}
                  placeholder="Brand tagline"
                  className="px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#00A8C6]"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={brand.logo || ""}
                    onChange={(e) => {
                      const updated = [...settings.brands];
                      updated[idx] = { ...brand, logo: e.target.value };
                      setSettings((prev) => ({ ...prev, brands: updated }));
                    }}
                    placeholder="Logo URL (optional)"
                    className="flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#00A8C6]"
                  />
                  <label className="px-2.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        uploadSingleImage(file, `brand-${idx}`, (url) => {
                          const updated = [...settings.brands];
                          updated[idx] = { ...brand, logo: url };
                          setSettings((prev) => ({ ...prev, brands: updated }));
                        });
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add New Brand Row */}
        <div className="rounded-xl border border-dashed border-cyan-300 bg-[#ECFAFD]/60 p-4 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284A8]">
            + Add New Brand (e.g. Rolex, Casio, Seiko)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-center">
            <input
              type="text"
              value={newBrandName}
              onChange={(e) => setNewBrandName(e.target.value)}
              placeholder="Brand name *"
              className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none focus:border-[#00A8C6]"
            />
            <input
              type="text"
              value={newBrandTagline}
              onChange={(e) => setNewBrandTagline(e.target.value)}
              placeholder="Short tagline"
              className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none focus:border-[#00A8C6]"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newBrandLogo}
                onChange={(e) => setNewBrandLogo(e.target.value)}
                placeholder="Logo URL or upload"
                className="flex-1 min-w-0 px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none focus:border-[#00A8C6]"
              />
              <label className="px-3 py-2 rounded-xl bg-slate-950 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploadingKey === "new-brand" ? "..." : "Logo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file)
                      uploadSingleImage(file, "new-brand", setNewBrandLogo);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newBrandNav}
                  onChange={(e) => setNewBrandNav(e.target.checked)}
                  className="accent-[#00A8C6]"
                />
                In Nav
              </label>
              <button
                type="button"
                onClick={handleAddBrand}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#00A8C6] hover:bg-[#0284A8] text-white text-xs sm:text-sm font-bold"
              >
                <Plus className="w-4 h-4" />
                Add Brand
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-950 flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#00A8C6]" />
            Watch Categories
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Controls Home page category cards, Catalogue filter chips, and Watch category options.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {settings.categories.map((cat, idx) => (
            <div
              key={`${cat.name}-${idx}`}
              className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/50 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={cat.image || "/images/banners/cat-analog.webp"}
                    alt={cat.name}
                    className="w-11 h-11 rounded-lg object-cover bg-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-950 truncate">
                      {cat.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {cat.subtitle || "Category"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      categories: prev.categories.filter((_, i) => i !== idx),
                    }))
                  }
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                  aria-label={`Remove ${cat.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={cat.subtitle || ""}
                onChange={(e) => {
                  const updated = [...settings.categories];
                  updated[idx] = { ...cat, subtitle: e.target.value };
                  setSettings((prev) => ({ ...prev, categories: updated }));
                }}
                placeholder="Subtitle"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white outline-none"
              />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-center">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Category name (e.g. Luxury)"
            className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
          />
          <input
            type="text"
            value={newCatSubtitle}
            onChange={(e) => setNewCatSubtitle(e.target.value)}
            placeholder="Subtitle (e.g. Swiss Automatic)"
            className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
          />
          <div className="flex gap-1.5">
            <input
              type="text"
              value={newCatImage}
              onChange={(e) => setNewCatImage(e.target.value)}
              placeholder="Image URL or upload"
              className="flex-1 min-w-0 px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
            />
            <label className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer inline-flex items-center shrink-0">
              <Upload className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file)
                    uploadSingleImage(file, "new-cat", setNewCatImage);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <button
            type="button"
            onClick={handleAddCategory}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 hover:bg-[#00A8C6] text-white text-xs sm:text-sm font-bold"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        </div>
      </section>

      {/* 3. VIBES, WEARER STYLES & PRICE FILTERS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-950 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[#00A8C6]" />
            Vibes, Styles &amp; Catalogue Filters
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Add or remove Wearer/Style options, Vibes (Shop Your Vibe), and Price filter brackets.
          </p>
        </div>

        {/* Wearer / Style chips */}
        <div className="space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Wearer / Style Filter Options
          </p>
          <div className="flex flex-wrap gap-2 items-center">
            {settings.genders.map((g) => (
              <span
                key={g}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-sm font-semibold text-slate-800"
              >
                {g}
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      genders: prev.genders.filter((x) => x !== g),
                    }))
                  }
                  className="text-slate-400 hover:text-red-600 font-bold"
                  aria-label={`Remove ${g}`}
                >
                  ×
                </button>
              </span>
            ))}
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={newGender}
                onChange={(e) => setNewGender(e.target.value)}
                placeholder="Add style (e.g. Couples)"
                className="px-3 py-1.5 text-sm border border-slate-300 rounded-full outline-none focus:border-[#00A8C6]"
              />
              <button
                type="button"
                onClick={handleAddGender}
                className="px-3.5 py-1.5 rounded-full bg-slate-950 text-white text-xs font-bold"
              >
                + Add
              </button>
            </div>
          </div>
        </div>

        {/* Vibes */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Vibes (Home &ldquo;Shop Your Vibe&rdquo; + Filter)
          </p>
          <div className="flex flex-wrap gap-2.5">
            {settings.vibes.map((v, idx) => (
              <div
                key={`${v.name}-${idx}`}
                className="inline-flex items-center gap-2.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
              >
                <img
                  src={v.image || "/images/banners/vibe-casual.webp"}
                  alt={v.name}
                  className="w-8 h-8 rounded-lg object-cover"
                />
                <span className="text-sm font-bold text-slate-900">
                  {v.name}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      vibes: prev.vibes.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-red-600 hover:text-red-800 p-0.5"
                  aria-label={`Remove ${v.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center pt-1">
            <input
              type="text"
              value={newVibeName}
              onChange={(e) => setNewVibeName(e.target.value)}
              placeholder="New vibe (e.g. Executive)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newVibeImage}
                onChange={(e) => setNewVibeImage(e.target.value)}
                placeholder="Vibe photo URL or upload"
                className="flex-1 min-w-0 px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
              />
              <label className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer inline-flex items-center shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file)
                      uploadSingleImage(file, "new-vibe", setNewVibeImage);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={handleAddVibe}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 hover:bg-[#00A8C6] text-white text-xs sm:text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              Add Vibe
            </button>
          </div>
        </div>

        {/* Price Ranges */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Price Range Filter Options
          </p>
          <div className="flex flex-wrap gap-2">
            {settings.price_ranges.map((pr, idx) => (
              <span
                key={pr.id}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold text-slate-800"
              >
                {pr.label}
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      price_ranges: prev.price_ranges.filter(
                        (_, i) => i !== idx
                      ),
                    }))
                  }
                  className="text-red-500 hover:text-red-700 font-bold"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-center">
            <input
              type="text"
              value={newPriceLabel}
              onChange={(e) => setNewPriceLabel(e.target.value)}
              placeholder="Label (e.g. ₹25,000+)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none"
            />
            <input
              type="number"
              value={newPriceMin}
              onChange={(e) => setNewPriceMin(e.target.value)}
              placeholder="Min ₹"
              className="px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none"
            />
            <input
              type="number"
              value={newPriceMax}
              onChange={(e) => setNewPriceMax(e.target.value)}
              placeholder="Max ₹ (blank = no limit)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-xl outline-none"
            />
            <button
              type="button"
              onClick={handleAddPriceRange}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 hover:bg-[#00A8C6] text-white text-xs sm:text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              Add Range
            </button>
          </div>
        </div>
      </section>

      {/* 4. HERO PHOTO SLIDES */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-950 flex items-center gap-2">
            <ImagePlus className="w-5 h-5 text-[#00A8C6]" />
            Home Hero Photo Slides
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Customize the full-width photo slider at the top of the Home Page.
          </p>
        </div>

        <div className="space-y-3">
          {settings.hero_slides.map((slide, idx) => (
            <div
              key={`${slide.brand}-${idx}`}
              className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={slide.image}
                  alt={slide.headline}
                  className="w-24 h-14 rounded-lg object-cover bg-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase text-[#00A8C6]">
                    {slide.brand}
                  </p>
                  <p className="text-sm font-bold text-slate-950 truncate">
                    {slide.headline}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {slide.tagline}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    hero_slides: prev.hero_slides.filter((_, i) => i !== idx),
                  }))
                }
                className="self-end sm:self-center p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 shrink-0"
                aria-label="Remove slide"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#00A8C6]" />
            Add Hero Slide
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={newSlideBrand}
              onChange={(e) => setNewSlideBrand(e.target.value)}
              placeholder="Brand label (e.g. ROLEX) *"
              className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
            />
            <input
              type="text"
              value={newSlideHeadline}
              onChange={(e) => setNewSlideHeadline(e.target.value)}
              placeholder="Headline (e.g. Oyster Perpetual) *"
              className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
            />
            <input
              type="text"
              value={newSlideTagline}
              onChange={(e) => setNewSlideTagline(e.target.value)}
              placeholder="Tagline"
              className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
            />
            <input
              type="text"
              value={newSlideCta}
              onChange={(e) => setNewSlideCta(e.target.value)}
              placeholder="Button label (e.g. Shop Rolex)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
            />
            <input
              type="text"
              value={newSlideHref}
              onChange={(e) => setNewSlideHref(e.target.value)}
              placeholder="Link (e.g. /catalogue?brand=Rolex)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newSlideImage}
                onChange={(e) => setNewSlideImage(e.target.value)}
                placeholder="Photo URL or upload"
                className="flex-1 min-w-0 px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
              />
              <label className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer inline-flex items-center shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file)
                      uploadSingleImage(file, "new-slide", setNewSlideImage);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={newSlideDarkText}
                onChange={(e) => setNewSlideDarkText(e.target.checked)}
                className="accent-[#00A8C6]"
              />
              White / Light Background (Dark Text)
            </label>
            <button
              type="button"
              onClick={handleAddHeroSlide}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 hover:bg-[#00A8C6] text-white text-xs sm:text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              Add Slide
            </button>
          </div>
        </div>
      </section>

      <div className="sticky bottom-4 z-20 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3.5 rounded-full bg-[#00A8C6] hover:bg-[#0284A8] text-white text-sm font-extrabold uppercase tracking-wider shadow-xl disabled:opacity-50"
        >
          {saving ? "Saving Changes..." : "Save All Site Content & Filters"}
        </button>
      </div>
    </form>
  );
}
