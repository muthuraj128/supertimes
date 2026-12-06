export type WatchBrand = "Titan" | "Sonata" | "Fastrack";

export type WatchCategory = "Analog" | "Smart" | "Digital" | "Chronograph";

export type WatchGender = "Guys" | "Girls" | "Unisex";

export type WatchVibe =
  | "Elevated Casual"
  | "Adventure"
  | "Minimalist"
  | "Festive"
  | "Sport";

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

export interface StoreSettings {
  id: number;
  shop_name: string;
  tagline: string;
  whatsapp_number: string;
  store_address: string;
  store_hours: string;
  promo_banner_text: string;
  marquee_text: string;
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
