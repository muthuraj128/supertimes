const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const SERVER_FALLBACK_MAX_BYTES = 4 * 1024 * 1024;

function inferMimeType(file: File): string {
  if (file.type && file.type !== "application/octet-stream") {
    return file.type;
  }
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    svg: "image/svg+xml",
    gif: "image/gif",
    avif: "image/avif",
  };
  return map[ext] || "image/jpeg";
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    const snippet = text.replace(/<[^>]+>/g, " ").trim().slice(0, 120);
    throw new Error(
      `Upload server error (HTTP ${res.status})${snippet ? `: ${snippet}` : ""}`
    );
  }
}

async function uploadViaMultipart(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await parseJsonResponse<{ url?: string; error?: string }>(res);
  if (!res.ok || !data.url) {
    throw new Error(data.error || `Image upload failed (HTTP ${res.status})`);
  }
  return data.url;
}

/**
 * Upload an image file to Supabase Storage via signed URL when available
 * (avoiding serverless body limits), falling back to /api/upload multipart.
 */
export async function uploadImageFile(file: File): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be under 10 MB");
  }

  const initRes = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileName: file.name, fileSize: file.size }),
  });

  const initData = await parseJsonResponse<{
    mode?: "signed" | "local";
    signedUrl?: string;
    publicUrl?: string;
    error?: string;
  }>(initRes);

  if (!initRes.ok) {
    throw new Error(
      initData.error || `Upload initialization failed (HTTP ${initRes.status})`
    );
  }

  if (initData.mode === "signed" && initData.signedUrl && initData.publicUrl) {
    try {
      const putRes = await fetch(initData.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": inferMimeType(file) },
        body: file,
      });
      if (putRes.ok) {
        return initData.publicUrl;
      }
      if (file.size > SERVER_FALLBACK_MAX_BYTES) {
        const errText = await putRes.text();
        throw new Error(
          `Direct storage upload failed (HTTP ${putRes.status})${
            errText ? `: ${errText.slice(0, 120)}` : ""
          }`
        );
      }
    } catch (err) {
      if (file.size > SERVER_FALLBACK_MAX_BYTES) {
        throw err instanceof Error ? err : new Error("Direct storage upload failed");
      }
    }
  }

  return uploadViaMultipart(file);
}
