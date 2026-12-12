"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Database,
  ExternalLink,
  ImagePlus,
  Layers,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Watch as WatchIcon,
  X,
} from "lucide-react";
import { AdminContentManager } from "@/components/AdminContentManager";
import { useStore } from "@/context/StoreContext";
import {
  formatINR,
  getDiscountPercent,
  sanitizeWhatsAppNumber,
} from "@/lib/whatsapp";
import type {
  StoreSettings,
  Watch,
  WatchBadge,
  WatchBrand,
  WatchCategory,
  WatchColor,
  WatchGender,
  WatchInput,
  WatchVibe,
} from "@/types/watch";

const EMPTY_FORM: WatchInput = {
  title: "",
  sku: "",
  brand: "Fastrack",
  category: "Analog",
  gender: "Guys",
  vibe: "Elevated Casual",
  price: 1995,
  mrp: 2495,
  rating: 4.7,
  reviews_count: 15,
  badge: "New Arrival",
  colors: [{ name: "Classic Black", hex: "#18181b" }],
  strap_material: "Stainless Steel",
  dial_color: "Black",
  water_resistance: "5 ATM / 50m",
  warranty: "24 Months Brand Warranty",
  description: "",
  images: [],
  in_stock: true,
  is_trending: true,
  is_featured: false,
};

export function AdminDashboardClient({
  initialWatches,
  initialSettings,
  storageMode,
}: {
  initialWatches: Watch[];
  initialSettings: StoreSettings;
  storageMode: "supabase" | "local";
}) {
  const router = useRouter();
  const { setSettings: setGlobalSettings } = useStore();

  const [watches, setWatches] = useState<Watch[]>(initialWatches);
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [adminPasscode, setAdminPasscode] = useState("");
  const [activeTab, setActiveTab] = useState<
    "watches" | "content" | "settings"
  >("watches");

  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState<string>("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<WatchInput>(EMPTY_FORM);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#18181b");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3200);
  };

  const filteredWatches = useMemo(() => {
    return watches.filter((w) => {
      if (brandFilter !== "All" && w.brand !== brandFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          w.title.toLowerCase().includes(q) ||
          w.sku.toLowerCase().includes(q) ||
          w.brand.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [watches, brandFilter, search]);

  const brandNames = useMemo(
    () => settings.brands.map((b) => b.name),
    [settings.brands]
  );

  const stats = {
    total: watches.length,
    inStock: watches.filter((w) => w.in_stock).length,
    brandSummary: brandNames
      .map(
        (name) =>
          `${name} (${
            watches.filter(
              (w) => w.brand.toLowerCase() === name.toLowerCase()
            ).length
          })`
      )
      .join(" • "),
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      brand: settings.brands[0]?.name || "Fastrack",
      category: settings.categories[0]?.name || "Analog",
      gender: settings.genders[0] || "Guys",
      vibe: settings.vibes[0]?.name || "Elevated Casual",
    });
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (watch: Watch) => {
    setEditingId(watch.id);
    setForm({
      title: watch.title,
      sku: watch.sku,
      brand: watch.brand,
      category: watch.category,
      gender: watch.gender,
      vibe: watch.vibe,
      price: watch.price,
      mrp: watch.mrp,
      rating: watch.rating,
      reviews_count: watch.reviews_count,
      badge: watch.badge,
      colors: watch.colors?.length ? watch.colors : [],
      strap_material: watch.strap_material,
      dial_color: watch.dial_color,
      water_resistance: watch.water_resistance,
      warranty: watch.warranty,
      description: watch.description,
      images: watch.images?.length ? watch.images : [],
      in_stock: watch.in_stock,
      is_trending: watch.is_trending,
      is_featured: watch.is_featured,
    });
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Image upload failed");
        return;
      }
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, data.url!],
      }));
    } catch {
      setErrorMsg("Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setNewImageUrl("");
  };

  const handleAddColor = () => {
    if (!newColorName.trim()) return;
    const item: WatchColor = {
      name: newColorName.trim(),
      hex: newColorHex,
    };
    setForm((prev) => ({ ...prev, colors: [...prev.colors, item] }));
    setNewColorName("");
  };

  const handleSaveWatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    try {
      const payload: WatchInput = {
        ...form,
        images:
          form.images.length > 0
            ? form.images
            : ["/images/watches/fastrack-stunners-blue.webp"],
      };

      const res = await fetch(
        editingId ? `/api/watches/${editingId}` : "/api/watches",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json()) as { watch?: Watch; error?: string };
      if (!res.ok || !data.watch) {
        setErrorMsg(data.error || "Failed to save watch");
        return;
      }

      if (editingId) {
        setWatches((prev) =>
          prev.map((w) => (w.id === editingId ? data.watch! : w))
        );
        notify(`Updated "${data.watch.title}"`);
      } else {
        setWatches((prev) => [data.watch!, ...prev]);
        notify(`Added "${data.watch.title}" to catalogue`);
      }
      setModalOpen(false);
      router.refresh();
    } catch {
      setErrorMsg("Network error saving watch.");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (
    watch: Watch,
    field: "in_stock" | "is_trending"
  ) => {
    const nextVal = !watch[field];
    setWatches((prev) =>
      prev.map((w) => (w.id === watch.id ? { ...w, [field]: nextVal } : w))
    );
    const res = await fetch(`/api/watches/${watch.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: nextVal }),
    });
    if (!res.ok) {
      setWatches((prev) =>
        prev.map((w) => (w.id === watch.id ? { ...w, [field]: !nextVal } : w))
      );
    } else {
      router.refresh();
    }
  };

  const handleDeleteWatch = async (watch: Watch) => {
    if (!confirm(`Delete "${watch.title}" (${watch.sku}) from catalogue?`)) {
      return;
    }
    const res = await fetch(`/api/watches/${watch.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setWatches((prev) => prev.filter((w) => w.id !== watch.id));
      notify(`Deleted "${watch.sku}"`);
      router.refresh();
    }
  };

  const saveSettingsPatch = async (
    patch: Partial<StoreSettings>,
    message = "Settings saved!"
  ) => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as {
        settings?: StoreSettings;
        error?: string;
      };
      if (res.ok && data.settings) {
        setSettings(data.settings);
        setGlobalSettings(data.settings);
        notify(message);
        router.refresh();
      } else {
        setErrorMsg(data.error || "Failed to save settings");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<StoreSettings> = {
      shop_name: settings.shop_name,
      tagline: settings.tagline,
      whatsapp_number: settings.whatsapp_number,
      store_address: settings.store_address,
      store_hours: settings.store_hours,
      promo_banner_text: settings.promo_banner_text,
      marquee_text: settings.marquee_text,
    };
    if (adminPasscode.trim()) {
      payload.admin_passcode = adminPasscode.trim();
    }
    await saveSettingsPatch(payload, "Store & WhatsApp settings saved!");
    setAdminPasscode("");
  };

  const handleSeedSampleData = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      if (res.ok) {
        const listRes = await fetch("/api/watches");
        const listData = (await listRes.json()) as { watches: Watch[] };
        setWatches(listData.watches);
        notify("Sample Titan, Sonata & Fastrack watches loaded!");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/login", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Admin Panel
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
                storageMode === "supabase"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-[#ECFAFD] text-[#0284A8] border border-cyan-200"
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              {storageMode === "supabase" ? "Supabase Live" : "Local JSON Mode"}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Watches added or updated here appear immediately on the Home &amp; Catalogue pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-slate-300 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-100"
          >
            <ExternalLink className="w-4 h-4" />
            View Storefront
          </Link>
          {storageMode === "supabase" && watches.length === 0 && (
            <button
              type="button"
              onClick={handleSeedSampleData}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800"
            >
              <Sparkles className="w-4 h-4 text-[#5CE1E6]" />
              Load Sample Watches
            </button>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-red-200 text-red-700 text-xs sm:text-sm font-bold hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mt-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {statusMsg}
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mt-6">
        <div className="p-5 rounded-2xl border border-slate-200 bg-white">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Total Watches
          </p>
          <p className="font-display text-3xl font-extrabold text-slate-950 mt-1">
            {stats.total}
          </p>
          <p className="text-xs text-emerald-700 font-semibold mt-1">
            {stats.inStock} currently in stock
          </p>
        </div>
        <div className="p-5 rounded-2xl border border-slate-200 bg-white">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Brand Mix ({brandNames.length})
          </p>
          <p className="text-sm font-extrabold text-slate-950 mt-2 line-clamp-2">
            {stats.brandSummary || "No brands"}
          </p>
        </div>
        <div className="p-5 rounded-2xl border border-slate-200 bg-white">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            WhatsApp Order Desk
          </p>
          <p className="text-sm sm:text-base font-extrabold text-slate-950 mt-2 truncate">
            +{sanitizeWhatsAppNumber(settings.whatsapp_number)}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className="text-xs font-bold text-[#00A8C6] hover:underline mt-1"
          >
            Change Number →
          </button>
        </div>
        <div className="p-5 rounded-2xl border border-slate-900 bg-slate-950 text-white flex flex-col justify-between">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Quick Action
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 bg-[#00A8C6] hover:bg-[#0284A8] text-white text-sm font-extrabold uppercase tracking-wider py-2.5 rounded-full transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Watch
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar mt-8 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("watches")}
          className={`px-4 py-3 text-sm font-bold inline-flex items-center gap-2 border-b-2 transition-colors shrink-0 ${
            activeTab === "watches"
              ? "border-[#00A8C6] text-slate-950"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <Package className="w-4 h-4" />
          Catalogue Inventory ({watches.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("content")}
          className={`px-4 py-3 text-sm font-bold inline-flex items-center gap-2 border-b-2 transition-colors shrink-0 ${
            activeTab === "content"
              ? "border-[#00A8C6] text-slate-950"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <Layers className="w-4 h-4" />
          Brands, Filters &amp; Home
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("settings")}
          className={`px-4 py-3 text-sm font-bold inline-flex items-center gap-2 border-b-2 transition-colors shrink-0 ${
            activeTab === "settings"
              ? "border-[#00A8C6] text-slate-950"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <Settings className="w-4 h-4" />
          Store &amp; WhatsApp Settings
        </button>
      </div>

      {activeTab === "watches" ? (
        <div className="mt-6">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {["All", ...brandNames].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBrandFilter(b)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border shrink-0 transition-colors ${
                    brandFilter === b
                      ? "bg-slate-950 text-white border-slate-950"
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKU or title..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-full bg-white outline-none focus:border-[#00A8C6]"
                />
              </div>
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 bg-[#00A8C6] hover:bg-[#0284A8] text-white text-xs sm:text-sm font-extrabold px-5 py-2.5 rounded-full shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add Watch
              </button>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Watch</th>
                    <th className="py-3.5 px-4">Brand / Cat</th>
                    <th className="py-3.5 px-4">Price / MRP</th>
                    <th className="py-3.5 px-4">In Stock</th>
                    <th className="py-3.5 px-4">Trending</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredWatches.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-14 text-center text-slate-500"
                      >
                        No watches found. Click &ldquo;Add Watch&rdquo; to list your first timepiece.
                      </td>
                    </tr>
                  ) : (
                    filteredWatches.map((w) => (
                      <tr key={w.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5 min-w-[240px]">
                            <img
                              src={
                                w.images[0] ||
                                "/images/watches/fastrack-stunners-blue.webp"
                              }
                              alt={w.title}
                              className="w-14 h-14 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-950 line-clamp-1">
                                {w.title}
                              </p>
                              <p className="text-xs text-slate-500 mt-0.5">
                                SKU: {w.sku} • {w.gender}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-block text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#ECFAFD] text-[#0284A8]">
                            {w.brand}
                          </span>
                          <p className="text-xs text-slate-500 mt-1">
                            {w.category}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <p className="font-extrabold text-slate-950">
                            {formatINR(w.price)}
                          </p>
                          {w.mrp > w.price && (
                            <p className="text-xs text-slate-400 line-through">
                              {formatINR(w.mrp)}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleQuickToggle(w, "in_stock")}
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              w.in_stock
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-500 border border-slate-200"
                            }`}
                          >
                            {w.in_stock ? "In Stock" : "Out"}
                          </button>
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleQuickToggle(w, "is_trending")}
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              w.is_trending
                                ? "bg-[#ECFAFD] text-[#0284A8] border border-cyan-200"
                                : "bg-slate-100 text-slate-500 border border-slate-200"
                            }`}
                          >
                            {w.is_trending ? "Trending" : "Standard"}
                          </button>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(w)}
                              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700"
                              aria-label="Edit watch"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteWatch(w)}
                              className="p-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600"
                              aria-label="Delete watch"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === "content" ? (
        <AdminContentManager
          settings={settings}
          setSettings={setSettings}
          onSave={(patch) =>
            saveSettingsPatch(patch, "Brands, filters & home content updated across the site!")
          }
          saving={saving}
        />
      ) : (
        /* Store & WhatsApp Settings Tab */
        <form
          onSubmit={handleSaveSettings}
          className="mt-6 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                WhatsApp Order Number (with country code)
              </label>
              <input
                type="text"
                required
                value={settings.whatsapp_number}
                onChange={(e) =>
                  setSettings({ ...settings, whatsapp_number: e.target.value })
                }
                placeholder="919876543210"
                className="w-full px-4 py-2.5 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
              />
              <a
                href={`https://wa.me/${sanitizeWhatsAppNumber(
                  settings.whatsapp_number
                )}?text=${encodeURIComponent(
                  "Test message from SuperTimes Admin"
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00A8C6] hover:underline mt-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Test WhatsApp Link (+
                {sanitizeWhatsAppNumber(settings.whatsapp_number)})
              </a>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Shop Name
              </label>
              <input
                type="text"
                required
                value={settings.shop_name}
                onChange={(e) =>
                  setSettings({ ...settings, shop_name: e.target.value })
                }
                className="w-full px-4 py-2.5 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Tagline
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) =>
                  setSettings({ ...settings, tagline: e.target.value })
                }
                className="w-full px-4 py-2.5 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Store Address
              </label>
              <input
                type="text"
                value={settings.store_address}
                onChange={(e) =>
                  setSettings({ ...settings, store_address: e.target.value })
                }
                className="w-full px-4 py-2.5 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Opening Hours
              </label>
              <input
                type="text"
                value={settings.store_hours}
                onChange={(e) =>
                  setSettings({ ...settings, store_hours: e.target.value })
                }
                className="w-full px-4 py-2.5 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Top Promo Banner Text
              </label>
              <input
                type="text"
                value={settings.promo_banner_text}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    promo_banner_text: e.target.value,
                  })
                }
                className="w-full px-4 py-2.5 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Home Page Marquee Text
              </label>
              <input
                type="text"
                value={settings.marquee_text}
                onChange={(e) =>
                  setSettings({ ...settings, marquee_text: e.target.value })
                }
                className="w-full px-4 py-2.5 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
              />
            </div>

            {storageMode === "local" && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Change Admin Passcode (leave blank to keep current)
                </label>
                <input
                  type="password"
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="New admin passcode"
                  className="w-full px-4 py-2.5 text-sm sm:text-base border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3.5 rounded-full bg-[#00A8C6] hover:bg-[#0284A8] text-white text-sm font-extrabold uppercase tracking-wider shadow-sm disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Store Settings"}
          </button>
        </form>
      )}

      {/* Add / Edit Watch Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <WatchIcon className="w-5 h-5 text-[#00A8C6]" />
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-950">
                  {editingId ? "Edit Watch" : "Add New Watch"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveWatch}
              className="flex-1 overflow-y-auto p-6 space-y-5"
            >
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Watch Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Fastrack Stunners Blue Dial Metal Watch"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    SKU / Model Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="e.g. 38169PP02W"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Brand *
                  </label>
                  <select
                    value={form.brand}
                    onChange={(e) =>
                      setForm({ ...form, brand: e.target.value as WatchBrand })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white outline-none focus:border-[#00A8C6]"
                  >
                    {Array.from(
                      new Set([
                        ...settings.brands.map((b) => b.name),
                        ...(form.brand ? [form.brand] : []),
                      ])
                    ).map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as WatchCategory,
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white outline-none focus:border-[#00A8C6]"
                  >
                    {Array.from(
                      new Set([
                        ...settings.categories.map((c) => c.name),
                        ...(form.category ? [form.category] : []),
                      ])
                    ).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Wearer / Style
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        gender: e.target.value as WatchGender,
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white outline-none focus:border-[#00A8C6]"
                  >
                    {Array.from(
                      new Set([
                        ...settings.genders,
                        ...(form.gender ? [form.gender] : []),
                      ])
                    ).map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    MRP (₹) •{" "}
                    <span className="text-[#00A8C6]">
                      {getDiscountPercent(form.price, form.mrp)}% off
                    </span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.mrp}
                    onChange={(e) =>
                      setForm({ ...form, mrp: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Vibe / Collection
                  </label>
                  <select
                    value={form.vibe}
                    onChange={(e) =>
                      setForm({ ...form, vibe: e.target.value as WatchVibe })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white outline-none focus:border-[#00A8C6]"
                  >
                    {Array.from(
                      new Set([
                        ...settings.vibes.map((v) => v.name),
                        ...(form.vibe ? [form.vibe] : []),
                      ])
                    ).map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Badge Tag
                  </label>
                  <select
                    value={form.badge || ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        badge: (e.target.value || null) as WatchBadge,
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white outline-none focus:border-[#00A8C6]"
                  >
                    <option value="">None</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="New Arrival">New Arrival</option>
                    <option value="Trending">Trending</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Strap Material
                  </label>
                  <input
                    type="text"
                    value={form.strap_material}
                    onChange={(e) =>
                      setForm({ ...form, strap_material: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Dial Color
                  </label>
                  <input
                    type="text"
                    value={form.dial_color}
                    onChange={(e) =>
                      setForm({ ...form, dial_color: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Water Resistance
                  </label>
                  <input
                    type="text"
                    value={form.water_resistance}
                    onChange={(e) =>
                      setForm({ ...form, water_resistance: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                    Warranty
                  </label>
                  <input
                    type="text"
                    value={form.warranty}
                    onChange={(e) =>
                      setForm({ ...form, warranty: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Highlight dial finish, movement, strap comfort..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl outline-none focus:border-[#00A8C6]"
                />
              </div>

              {/* Image Upload & URL Management */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold uppercase text-slate-800 flex items-center gap-1.5">
                    <ImagePlus className="w-4 h-4 text-[#00A8C6]" />
                    Watch Photos (Upload or Paste URL)
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? "Uploading..." : "Upload File"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="https://... or /images/watches/..."
                    className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none focus:border-[#00A8C6]"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-4 py-2 rounded-xl border border-slate-900 text-xs font-bold hover:bg-slate-900 hover:text-white"
                  >
                    Add URL
                  </button>
                </div>

                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {form.images.map((img, idx) => (
                      <div
                        key={`${img}-${idx}`}
                        className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-300 bg-white group"
                      >
                        <img
                          src={img}
                          alt="Watch preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/75 text-white flex items-center justify-center"
                          aria-label="Remove image"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Color Swatches */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <label className="block text-xs font-extrabold uppercase text-slate-800">
                  Color Variants
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-10 h-10 rounded-lg border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="Color name (e.g. Emerald Gold)"
                    className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddColor}
                    className="px-4 py-2 rounded-xl border border-slate-900 text-xs font-bold hover:bg-slate-900 hover:text-white"
                  >
                    Add
                  </button>
                </div>
                {form.colors.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.colors.map((c, i) => (
                      <span
                        key={`${c.name}-${i}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              colors: prev.colors.filter((_, idx) => idx !== i),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Visibility Toggles */}
              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.in_stock}
                    onChange={(e) =>
                      setForm({ ...form, in_stock: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#00A8C6]"
                  />
                  In Stock
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_trending}
                    onChange={(e) =>
                      setForm({ ...form, is_trending: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#00A8C6]"
                  />
                  Show in Home Trending
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({ ...form, is_featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#00A8C6]"
                  />
                  Featured Spotlight
                </label>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-2.5 rounded-full bg-[#00A8C6] hover:bg-[#0284A8] text-white text-sm font-extrabold uppercase tracking-wider shadow-sm disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Publish Watch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
