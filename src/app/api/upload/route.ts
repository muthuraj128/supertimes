import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createWatchImageUploadUrl, uploadWatchImage } from "@/lib/store";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function inferContentType(fileName: string, reportedType?: string): string {
  if (reportedType && reportedType !== "application/octet-stream") {
    return reportedType;
  }
  const ext = path.extname(fileName).toLowerCase();
  const map: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".gif": "image/gif",
    ".avif": "image/avif",
  };
  return map[ext] || "image/jpeg";
}

export async function POST(req: NextRequest) {
  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json(
      { error: "Session expired — please sign in again." },
      { status: 401 }
    );
  }

  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = (await req.json()) as {
        fileName?: string;
        fileSize?: number;
      };
      if (!body.fileName) {
        return NextResponse.json(
          { error: "fileName is required" },
          { status: 400 }
        );
      }
      if (typeof body.fileSize === "number" && body.fileSize > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "Image must be under 10 MB" },
          { status: 400 }
        );
      }

      const signed = await createWatchImageUploadUrl(
        body.fileName,
        auth.supabaseAccessToken
      );
      if (signed) {
        return NextResponse.json({ mode: "signed", ...signed });
      }
      return NextResponse.json({ mode: "local" });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image must be under 10 MB" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const resolvedType = inferContentType(file.name, file.type);
    const url = await uploadWatchImage(
      buffer,
      file.name,
      resolvedType,
      auth.supabaseAccessToken
    );

    return NextResponse.json({ url });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
