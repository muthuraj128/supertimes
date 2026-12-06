import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  signSessionToken,
  SUPABASE_TOKEN_COOKIE,
} from "@/lib/auth";
import { getConfiguredPasscode, getStorageMode } from "@/lib/store";
import { getSupabasePublicClient } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      mode?: "passcode" | "supabase";
      passcode?: string;
      email?: string;
      password?: string;
    };

    let accessToken: string | undefined;

    if (body.mode === "supabase") {
      const supabase = getSupabasePublicClient();
      if (!supabase) {
        return NextResponse.json(
          { error: "Supabase is not configured in .env.local" },
          { status: 400 }
        );
      }
      if (!body.email || !body.password) {
        return NextResponse.json(
          { error: "Email and password are required." },
          { status: 400 }
        );
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });
      if (error || !data.session) {
        return NextResponse.json(
          { error: error?.message || "Invalid Supabase credentials" },
          { status: 401 }
        );
      }
      accessToken = data.session.access_token;
    } else {
      const expected = await getConfiguredPasscode();
      if (!body.passcode || body.passcode !== expected) {
        return NextResponse.json(
          { error: "Invalid admin passcode." },
          { status: 401 }
        );
      }
    }

    const token = signSessionToken(`admin:${Date.now()}`);
    const res = NextResponse.json({
      success: true,
      storageMode: getStorageMode(),
    });

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    if (accessToken) {
      res.cookies.set(SUPABASE_TOKEN_COOKIE, accessToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Login failed" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  res.cookies.delete(SUPABASE_TOKEN_COOKIE);
  return res;
}
