import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getStorageMode } from "@/lib/store";

export async function GET() {
  const auth = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated: auth.authenticated,
    storageMode: getStorageMode(),
  });
}
