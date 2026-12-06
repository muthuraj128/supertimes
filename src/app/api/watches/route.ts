import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createWatch, getWatches } from "@/lib/store";
import type { WatchInput } from "@/types/watch";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const watches = await getWatches({
      brand: sp.get("brand") ?? undefined,
      category: sp.get("category") ?? undefined,
      gender: sp.get("gender") ?? undefined,
      vibe: sp.get("vibe") ?? undefined,
      search: sp.get("search") ?? undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      inStockOnly: sp.get("inStockOnly") === "true",
      trendingOnly: sp.get("trendingOnly") === "true",
      sort: (sp.get("sort") as "featured" | "trending" | "price_asc" | "price_desc" | "rating" | "newest") ?? "featured",
    });
    return NextResponse.json({ watches });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load watches" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<WatchInput>;
    if (!body.title?.trim() || !body.sku?.trim() || !body.brand) {
      return NextResponse.json(
        { error: "Title, SKU, and Brand are required." },
        { status: 400 }
      );
    }

    const input: WatchInput = {
      title: body.title.trim(),
      sku: body.sku.trim(),
      brand: body.brand,
      category: body.category || "Analog",
      gender: body.gender || "Guys",
      vibe: body.vibe || "Elevated Casual",
      price: Number(body.price) || 0,
      mrp: Number(body.mrp) || Number(body.price) || 0,
      rating: Number(body.rating) || 4.6,
      reviews_count: Number(body.reviews_count) || 1,
      badge: body.badge ?? null,
      colors: Array.isArray(body.colors) ? body.colors : [],
      strap_material: body.strap_material || "Stainless Steel",
      dial_color: body.dial_color || "Black",
      water_resistance: body.water_resistance || "5 ATM / 50m",
      warranty: body.warranty || "24 Months Brand Warranty",
      description: body.description || "",
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/images/watches/fastrack-stunners-blue.webp"],
      in_stock: body.in_stock ?? true,
      is_trending: body.is_trending ?? false,
      is_featured: body.is_featured ?? false,
    };

    const watch = await createWatch(input, auth.supabaseAccessToken);
    return NextResponse.json({ watch }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create watch" },
      { status: 500 }
    );
  }
}
