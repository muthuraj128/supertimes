import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { DEFAULT_SETTINGS, SEED_WATCHES } from "@/lib/seed-data";
import { getSupabaseAdminClient } from "@/lib/supabase";

export async function POST() {
  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdminClient(auth.supabaseAccessToken);
  if (!supabase) {
    return NextResponse.json({
      seeded: true,
      mode: "local",
      message: "Local mode is already initialized with sample watches.",
    });
  }

  try {
    await supabase.from("store_settings").upsert({
      id: 1,
      shop_name: DEFAULT_SETTINGS.shop_name,
      tagline: DEFAULT_SETTINGS.tagline,
      whatsapp_number: DEFAULT_SETTINGS.whatsapp_number,
      store_address: DEFAULT_SETTINGS.store_address,
      store_hours: DEFAULT_SETTINGS.store_hours,
      promo_banner_text: DEFAULT_SETTINGS.promo_banner_text,
      marquee_text: DEFAULT_SETTINGS.marquee_text,
      brands: DEFAULT_SETTINGS.brands,
      categories: DEFAULT_SETTINGS.categories,
      vibes: DEFAULT_SETTINGS.vibes,
      genders: DEFAULT_SETTINGS.genders,
      price_ranges: DEFAULT_SETTINGS.price_ranges,
      hero_slides: DEFAULT_SETTINGS.hero_slides,
    });

    const rows = SEED_WATCHES.map(({ id: _id, created_at: _c, updated_at: _u, ...rest }) => {
      void _id;
      void _c;
      void _u;
      return rest;
    });

    const { error } = await supabase
      .from("watches")
      .upsert(rows, { onConflict: "sku" });

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({
      seeded: true,
      mode: "supabase",
      count: rows.length,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to seed Supabase" },
      { status: 500 }
    );
  }
}
