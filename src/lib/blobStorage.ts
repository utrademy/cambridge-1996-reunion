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

function readToken(): string | null {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token || !token.startsWith("vercel_blob_rw_")) return null;
  return token;
}

export function isVercelBlobConfigured(): boolean {
  return readToken() !== null;
}

function getToken(): string {
  const token = readToken();
  if (!token) {
    throw new Error("BLOB_READ_WRITE_TOKEN no está configurado.");
  }
  return token;
}

function errorText(error: unknown): string {
  return (error instanceof Error ? error.message : String(error))
    .replace(/vercel_blob_[a-z0-9_]+/gi, "token")
    .replace(/\s+/g, " ")
    .trim();
}

function isAccessMismatch(error: unknown): boolean {
  return /private store|does not support|public access|cannot use public|access: 'private'|access: 'public'/i.test(
    errorText(error)
  );
}

function isContentTypeProblem(error: unknown): boolean {
  return /content type|contentType|not allowed/i.test(errorText(error));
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
  const attempts: BlobAccess[] = cachedAccess
    ? [cachedAccess, cachedAccess === "public" ? "private" : "public"]
    : ["public", "private"];
  const failures: unknown[] = [];

  for (const access of attempts) {
    try {
      const blob = await put(pathname, body, {
        access,
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType,
        token,
      });
      cachedAccess = access;
      return { blob, access };
    } catch (error) {
      cachedAccess = null;
      failures.push(error);
    }
  }

  const meaningful =
    failures.find((error) => !isAccessMismatch(error)) ??
    failures[failures.length - 1];
  throw meaningful instanceof Error
    ? meaningful
    : new Error(errorText(meaningful));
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
): Promise<void> {
  if (!isVercelBlobConfigured()) {
    throw new Error("BLOB_READ_WRITE_TOKEN no está configurado.");
  }

  const body = JSON.stringify(stateData);
  const contentTypes = [
    "application/json",
    "text/plain",
    "application/octet-stream",
  ];
  let lastError: unknown;

  for (const contentType of contentTypes) {
    try {
      await putWithDetectedAccess(CMS_STATE_BLOB_KEY, body, contentType);
      return;
    } catch (error) {
      lastError = error;
      console.error("[blob] save state failed", contentType, errorText(error));
      if (!isContentTypeProblem(error)) break;
    }
  }

  if (lastError && isContentTypeProblem(lastError)) {
    try {
      await putWithDetectedAccess(CMS_STATE_BLOB_KEY, body, "image/jpeg");
      return;
    } catch (error) {
      lastError = error;
      console.error("[blob] save state failed", "image/jpeg", errorText(error));
    }
  }

  const detail = errorText(lastError).slice(0, 220);
  if (/token|unauthorized|access denied|forbidden|invalid/i.test(detail)) {
    throw new Error(
      "El token de Vercel Blob no pudo escribir el archivo. Revisa BLOB_READ_WRITE_TOKEN en el proyecto publicado."
    );
  }
  throw new Error(
    detail || "El almacén permanente no aceptó el archivo del sitio."
  );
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
