import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteWatch, getWatchById, updateWatch } from "@/lib/store";
import type { WatchInput } from "@/types/watch";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const watch = await getWatchById(id);
  if (!watch) {
    return NextResponse.json({ error: "Watch not found" }, { status: 404 });
  }
  return NextResponse.json({ watch });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as Partial<WatchInput>;
    const watch = await updateWatch(id, body, auth.supabaseAccessToken);
    if (!watch) {
      return NextResponse.json({ error: "Watch not found" }, { status: 404 });
    }
    return NextResponse.json({ watch });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update watch" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await deleteWatch(id, auth.supabaseAccessToken);
    if (!deleted) {
      return NextResponse.json({ error: "Watch not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete watch" },
      { status: 500 }
    );
  }
}
