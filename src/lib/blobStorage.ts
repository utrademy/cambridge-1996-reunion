/**
 * Server-Side Vercel Blob Integration (Images + JSON State Persistence)
 * - Prefer `BLOB_READ_WRITE_TOKEN` (starts with vercel_blob_rw_).
 * - Works with Public or Private Blob stores.
 * - Private image URLs are exposed through `/api/blob?pathname=...` so the gallery can show them.
 * - Falls back to local `.data/` when Blob is not configured.
 */

import { get, list, put, type PutBlobResult } from "@vercel/blob";

const CMS_STATE_BLOB_KEY = "cambridge-1996/cms-state.json";

type BlobAccess = "public" | "private";

let cachedAccess: BlobAccess | null = null;

export function isVercelBlobConfigured(): boolean {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  return Boolean(token && token.startsWith("vercel_blob_rw_"));
}

function getToken(): string {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token || !token.startsWith("vercel_blob_rw_")) {
    throw new Error("BLOB_READ_WRITE_TOKEN no está configurado.");
  }
  return token;
}

function toAppUrl(pathname: string, blob: PutBlobResult): string {
  if (blob.url.includes(".public.")) {
    return blob.url;
  }
  return `/api/blob?pathname=${encodeURIComponent(pathname)}`;
}

async function putWithDetectedAccess(
  pathname: string,
  body: Buffer | string,
  contentType: string
): Promise<{ blob: PutBlobResult; access: BlobAccess }> {
  const token = getToken();

  if (cachedAccess) {
    const blob = await put(pathname, body, {
      access: cachedAccess,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
      token,
    });
    return { blob, access: cachedAccess };
  }

  try {
    const blob = await put(pathname, body, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
      token,
    });
    cachedAccess = "public";
    return { blob, access: "public" };
  } catch (publicError) {
    const message =
      publicError instanceof Error ? publicError.message : String(publicError);
    if (
      !/private store|public access|Cannot use public/i.test(message) &&
      !/access/i.test(message)
    ) {
      // Still try private in case the store is private with a different error wording
    }

    const blob = await put(pathname, body, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
      token,
    });
    cachedAccess = "private";
    return { blob, access: "private" };
  }
}

export async function uploadDataUrlToVercelBlob(
  pathname: string,
  dataUrl: string
): Promise<{ url: string; storageMode: "vercel-blob" | "static-memory" }> {
  if (!isVercelBlobConfigured() || !dataUrl.startsWith("data:")) {
    return { url: dataUrl, storageMode: "static-memory" };
  }

  try {
    const [meta, base64Data] = dataUrl.split(",");
    const contentTypeMatch = meta.match(/data:([^;]+);base64/);
    const contentType = contentTypeMatch ? contentTypeMatch[1] : "image/webp";
    const binary = Buffer.from(base64Data, "base64");
    const cleanPath = pathname.replace(/^\/+/, "");

    const { blob } = await putWithDetectedAccess(
      cleanPath,
      binary,
      contentType
    );

    return {
      url: toAppUrl(cleanPath, blob),
      storageMode: "vercel-blob",
    };
  } catch (error) {
    console.error("[blob] upload failed", error);
    return { url: dataUrl, storageMode: "static-memory" };
  }
}

export async function saveJsonStateToVercelBlob(
  stateData: unknown
): Promise<boolean> {
  if (!isVercelBlobConfigured()) return false;
  try {
    await putWithDetectedAccess(
      CMS_STATE_BLOB_KEY,
      JSON.stringify(stateData),
      "application/json; charset=utf-8"
    );
    return true;
  } catch (error) {
    console.error("[blob] save state failed", error);
    return false;
  }
}

export async function loadJsonStateFromVercelBlob<T>(): Promise<T | null> {
  if (!isVercelBlobConfigured()) return null;
  const token = getToken();

  try {
    const listed = await list({
      prefix: CMS_STATE_BLOB_KEY,
      limit: 10,
      token,
    });
    const match = listed.blobs.find((b) => b.pathname === CMS_STATE_BLOB_KEY);
    if (!match) return null;

    const accessModes: BlobAccess[] = cachedAccess
      ? [cachedAccess]
      : ["private", "public"];

    for (const access of accessModes) {
      try {
        const result = await get(CMS_STATE_BLOB_KEY, {
          access,
          token,
          useCache: false,
        });
        if (!result?.stream) continue;
        cachedAccess = access;
        const text = await new Response(result.stream).text();
        return JSON.parse(text) as T;
      } catch {
        // try next access mode
      }
    }

    // Fallback: public URL fetch (only works for public stores)
    const bustUrl = `${match.url}${match.url.includes("?") ? "&" : "?"}t=${Date.now()}`;
    const dataRes = await fetch(bustUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });
    if (!dataRes.ok) return null;
    return (await dataRes.json()) as T;
  } catch (error) {
    console.error("[blob] load state failed", error);
    return null;
  }
}

export async function readBlobStream(
  pathname: string
): Promise<{ stream: ReadableStream; contentType: string } | null> {
  if (!isVercelBlobConfigured()) return null;
  const token = getToken();
  const cleanPath = pathname.replace(/^\/+/, "");
  const accessModes: BlobAccess[] = cachedAccess
    ? [cachedAccess]
    : ["private", "public"];

  for (const access of accessModes) {
    try {
      const result = await get(cleanPath, { access, token });
      if (!result?.stream) continue;
      cachedAccess = access;
      return {
        stream: result.stream,
        contentType: result.blob.contentType || "application/octet-stream",
      };
    } catch {
      // try next
    }
  }
  return null;
}
