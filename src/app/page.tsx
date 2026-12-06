import { HomeClient } from "@/components/HomeClient";
import { getWatches } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const watches = await getWatches();
  return <HomeClient watches={watches} />;
}
