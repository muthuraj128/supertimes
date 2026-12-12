export type WatchBrand = string;

export type WatchCategory = string;

export type WatchGender = string;

export type WatchVibe = string;

export type WatchBadge = "Best Seller" | "New Arrival" | "Trending" | null;

export interface WatchColor {
  name: string;
  hex: string;
}

export interface Watch {
  id: string;
  title: string;
  sku: string;
  brand: WatchBrand;
  category: WatchCategory;
  gender: WatchGender;
  vibe: WatchVibe;
  price: number;
  mrp: number;
  rating: number;
  reviews_count: number;
  badge: WatchBadge;
  colors: WatchColor[];
  strap_material: string;
  dial_color: string;
  water_resistance: string;
  warranty: string;
  description: string;
  images: string[];
  in_stock: boolean;
  is_trending: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export type WatchInput = Omit<Watch, "id" | "created_at" | "updated_at">;

export interface BrandConfig {
  name: string;
  logo?: string;
  tagline?: string;
  showInNav?: boolean;
}

export interface CategoryConfig {
  name: string;
  subtitle?: string;
  image?: string;
}

export interface VibeConfig {
  name: string;
  image?: string;
}

export interface PriceRangeConfig {
  id: string;
  label: string;
  min: number;
  max: number | null;
}

export interface HeroSlideConfig {
  brand: string;
  headline: string;
  tagline: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  darkText?: boolean;
}

export interface StoreSettings {
  id: number;
  shop_name: string;
  tagline: string;
  whatsapp_number: string;
  store_address: string;
  store_hours: string;
  promo_banner_text: string;
  marquee_text: string;
  brands: BrandConfig[];
  categories: CategoryConfig[];
  vibes: VibeConfig[];
  genders: string[];
  price_ranges: PriceRangeConfig[];
  hero_slides: HeroSlideConfig[];
  admin_passcode?: string;
  updated_at: string;
}

export interface WatchQueryFilters {
  brand?: string;
  category?: string;
  gender?: string;
  vibe?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  trendingOnly?: boolean;
  sort?: "featured" | "trending" | "price_asc" | "price_desc" | "rating" | "newest";
}
