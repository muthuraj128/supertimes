import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_SETTINGS, SEED_WATCHES } from "@/lib/seed-data";
import {
  getSupabaseAdminClient,
  getSupabasePublicClient,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type {
  StoreSettings,
  Watch,
  WatchInput,
  WatchQueryFilters,
} from "@/types/watch";

interface LocalDb {
  watches: Watch[];
  settings: StoreSettings;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

function readLocalDb(): LocalDb {
  if (!fs.existsSync(DB_FILE)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const initial: LocalDb = {
      watches: SEED_WATCHES,
      settings: {
        ...DEFAULT_SETTINGS,
        admin_passcode: process.env.ADMIN_PASSCODE || "supertimes2026",
      },
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, "utf8");
  return JSON.parse(raw) as LocalDb;
}

function writeLocalDb(db: LocalDb): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

function applyFiltersAndSort(
  items: Watch[],
  filters?: WatchQueryFilters
): Watch[] {
  let result = [...items];

  if (filters?.brand && filters.brand !== "All") {
    const b = filters.brand.toLowerCase();
    result = result.filter((w) => w.brand.toLowerCase() === b);
  }
  if (filters?.category && filters.category !== "All") {
    const c = filters.category.toLowerCase();
    result = result.filter((w) => w.category.toLowerCase() === c);
  }
  if (filters?.gender && filters.gender !== "All") {
    const g = filters.gender.toLowerCase();
    result = result.filter((w) => w.gender.toLowerCase() === g);
  }
  if (filters?.vibe && filters.vibe !== "All") {
    const v = filters.vibe.toLowerCase();
    result = result.filter((w) => w.vibe.toLowerCase() === v);
  }
  if (filters?.inStockOnly) {
    result = result.filter((w) => w.in_stock);
  }
  if (filters?.trendingOnly) {
    result = result.filter((w) => w.is_trending);
  }
  if (typeof filters?.minPrice === "number" && !Number.isNaN(filters.minPrice)) {
    result = result.filter((w) => w.price >= filters.minPrice!);
  }
  if (typeof filters?.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
    result = result.filter((w) => w.price <= filters.maxPrice!);
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter(
      (w) =>
        w.title.toLowerCase().includes(q) ||
        w.brand.toLowerCase().includes(q) ||
        w.sku.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        w.dial_color.toLowerCase().includes(q) ||
        w.vibe.toLowerCase().includes(q)
    );
  }

  switch (filters?.sort) {
    case "price_asc":
      result.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      result.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      result.sort((a, b) => b.rating - a.rating || b.reviews_count - a.reviews_count);
      break;
    case "trending":
      result.sort(
        (a, b) =>
          Number(b.is_trending) - Number(a.is_trending) ||
          b.reviews_count - a.reviews_count
      );
      break;
    case "newest":
      result.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      break;
    case "featured":
    default:
      result.sort(
        (a, b) =>
          Number(b.is_featured) - Number(a.is_featured) ||
          Number(b.is_trending) - Number(a.is_trending) ||
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      break;
  }

  return result;
}

export async function getWatches(filters?: WatchQueryFilters): Promise<Watch[]> {
  const supabase = getSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("watches")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      return applyFiltersAndSort(data as Watch[], filters);
    }
  }

  const db = readLocalDb();
  return applyFiltersAndSort(db.watches, filters);
}

export async function getWatchById(id: string): Promise<Watch | null> {
  const supabase = getSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("watches")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!error && data) {
      return data as Watch;
    }
  }

  const db = readLocalDb();
  return db.watches.find((w) => w.id === id) ?? null;
}

export async function createWatch(
  input: WatchInput,
  accessToken?: string
): Promise<Watch> {
  const supabase = getSupabaseAdminClient(accessToken);
  if (supabase) {
    const { data, error } = await supabase
      .from("watches")
      .insert([input])
      .select("*")
      .single();
    if (error) {
      throw new Error(error.message);
    }
    return data as Watch;
  }

  const db = readLocalDb();
  const now = new Date().toISOString();
  const watch: Watch = {
    ...input,
    id: `wt-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
    updated_at: now,
  };
  db.watches.unshift(watch);
  writeLocalDb(db);
  return watch;
}

export async function updateWatch(
  id: string,
  patch: Partial<WatchInput>,
  accessToken?: string
): Promise<Watch | null> {
  const supabase = getSupabaseAdminClient(accessToken);
  if (supabase) {
    const { data, error } = await supabase
      .from("watches")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) {
      throw new Error(error.message);
    }
    return (data as Watch) ?? null;
  }

  const db = readLocalDb();
  const index = db.watches.findIndex((w) => w.id === id);
  if (index === -1) return null;
  const updated: Watch = {
    ...db.watches[index],
    ...patch,
    id,
    updated_at: new Date().toISOString(),
  };
  db.watches[index] = updated;
  writeLocalDb(db);
  return updated;
}

export async function deleteWatch(
  id: string,
  accessToken?: string
): Promise<boolean> {
  const supabase = getSupabaseAdminClient(accessToken);
  if (supabase) {
    const { error } = await supabase.from("watches").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }
    return true;
  }

  const db = readLocalDb();
  const prevLen = db.watches.length;
  db.watches = db.watches.filter((w) => w.id !== id);
  if (db.watches.length === prevLen) return false;
  writeLocalDb(db);
  return true;
}

function normalizeSettings(raw?: Partial<StoreSettings> | null): StoreSettings {
  const s = raw || {};
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    brands:
      Array.isArray(s.brands) && s.brands.length > 0
        ? s.brands
        : DEFAULT_SETTINGS.brands,
    categories:
      Array.isArray(s.categories) && s.categories.length > 0
        ? s.categories
        : DEFAULT_SETTINGS.categories,
    vibes:
      Array.isArray(s.vibes) && s.vibes.length > 0
        ? s.vibes
        : DEFAULT_SETTINGS.vibes,
    genders:
      Array.isArray(s.genders) && s.genders.length > 0
        ? s.genders
        : DEFAULT_SETTINGS.genders,
    price_ranges:
      Array.isArray(s.price_ranges) && s.price_ranges.length > 0
        ? s.price_ranges
        : DEFAULT_SETTINGS.price_ranges,
    hero_slides:
      Array.isArray(s.hero_slides) && s.hero_slides.length > 0
        ? s.hero_slides
        : DEFAULT_SETTINGS.hero_slides,
  };
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = getSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (!error && data) {
      return normalizeSettings(data as Partial<StoreSettings>);
    }
  }

  const db = readLocalDb();
  const { admin_passcode: _omit, ...publicSettings } = db.settings;
  void _omit;
  return normalizeSettings(publicSettings);
}

export async function getConfiguredPasscode(): Promise<string> {
  if (process.env.ADMIN_PASSCODE) {
    return process.env.ADMIN_PASSCODE;
  }
  const db = readLocalDb();
  return db.settings.admin_passcode || "supertimes2026";
}

export async function updateStoreSettings(
  patch: Partial<StoreSettings>,
  accessToken?: string
): Promise<StoreSettings> {
  const supabase = getSupabaseAdminClient(accessToken);
  if (supabase) {
    const { admin_passcode: _omit, ...dbPatch } = patch;
    void _omit;
    const { data, error } = await supabase
      .from("store_settings")
      .upsert({ id: 1, ...dbPatch })
      .select("*")
      .single();
    if (error) {
      throw new Error(error.message);
    }
    return normalizeSettings(data as Partial<StoreSettings>);
  }

  const db = readLocalDb();
  db.settings = {
    ...normalizeSettings(db.settings),
    ...patch,
    id: 1,
    updated_at: new Date().toISOString(),
  };
  writeLocalDb(db);
  const { admin_passcode: _omit, ...publicSettings } = db.settings;
  void _omit;
  return normalizeSettings(publicSettings);
}

function buildUploadFileName(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase() || ".jpg";
  const safeBase =
    path
      .basename(originalName, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 40) || "image";
  return `${Date.now()}-${safeBase}${ext}`;
}

export async function createWatchImageUploadUrl(
  originalName: string,
  accessToken?: string
): Promise<{ signedUrl: string; publicUrl: string } | null> {
  const supabase = getSupabaseAdminClient(accessToken);
  if (!supabase) return null;

  const fileName = buildUploadFileName(originalName);
  const { data: signedData, error } = await supabase.storage
    .from("watch-images")
    .createSignedUploadUrl(fileName);

  if (error || !signedData?.signedUrl) {
    throw new Error(error?.message || "Could not create signed upload URL");
  }

  const { data: pubData } = supabase.storage
    .from("watch-images")
    .getPublicUrl(fileName);

  return {
    signedUrl: signedData.signedUrl,
    publicUrl: pubData.publicUrl,
  };
}

export async function uploadWatchImage(
  fileBuffer: Buffer,
  originalName: string,
  contentType: string,
  accessToken?: string
): Promise<string> {
  const fileName = buildUploadFileName(originalName);

  const supabase = getSupabaseAdminClient(accessToken);
  if (supabase) {
    const { error } = await supabase.storage
      .from("watch-images")
      .upload(fileName, fileBuffer, {
        contentType,
        upsert: true,
      });
    if (error) {
      throw new Error(error.message);
    }
    const { data } = supabase.storage
      .from("watch-images")
      .getPublicUrl(fileName);
    return data.publicUrl;
  }

  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOADS_DIR, fileName), fileBuffer);
  return `/uploads/${fileName}`;
}

export function getStorageMode(): "supabase" | "local" {
  return isSupabaseConfigured() ? "supabase" : "local";
}
