import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { getStorageMode, getStoreSettings, getWatches } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    redirect("/admin/login");
  }

  const [watches, settings] = await Promise.all([
    getWatches(),
    getStoreSettings(),
  ]);

  return (
    <AdminDashboardClient
      initialWatches={watches}
      initialSettings={settings}
      storageMode={getStorageMode()}
    />
  );
}
