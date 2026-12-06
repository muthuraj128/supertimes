import { CatalogueClient } from "@/components/CatalogueClient";
import { getWatches } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (key: string) => {
    const val = sp[key];
    return Array.isArray(val) ? val[0] : val || "";
  };

  const watches = await getWatches();

  return (
    <CatalogueClient
      watches={watches}
      initialFilters={{
        brand: pick("brand") || "All",
        category: pick("category") || "All",
        gender: pick("gender") || "All",
        vibe: pick("vibe") || "All",
        search: pick("search") || "",
        sort: pick("sort") || "featured",
      }}
    />
  );
}
