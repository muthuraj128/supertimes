import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "supertimes_admin_session";
export const SUPABASE_TOKEN_COOKIE = "supertimes_sb_token";

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSCODE ||
    "supertimes-boutique-dev-secret-2026"
  );
}

export function signSessionToken(payload: string): string {
  const hmac = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${hmac}`;
}

export function verifySignedToken(token: string | undefined): boolean {
  if (!token) return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return false;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function isAdminAuthenticated(): Promise<{
  authenticated: boolean;
  supabaseAccessToken?: string;
}> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const sbToken = cookieStore.get(SUPABASE_TOKEN_COOKIE)?.value;

  if (verifySignedToken(sessionToken)) {
    return { authenticated: true, supabaseAccessToken: sbToken };
  }
  return { authenticated: false };
}
