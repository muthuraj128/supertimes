import { notFound } from "next/navigation";
import { WatchDetailClient } from "@/components/WatchDetailClient";
import { getWatchById, getWatches } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function WatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const watch = await getWatchById(id);
  if (!watch) {
    notFound();
  }

  const all = await getWatches();
  const related = all
    .filter(
      (w) =>
        w.id !== watch.id &&
        (w.brand === watch.brand || w.category === watch.category)
    )
    .slice(0, 4);

  return <WatchDetailClient watch={watch} related={related} />;
}
