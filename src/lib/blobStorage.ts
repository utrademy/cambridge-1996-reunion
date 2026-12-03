/**
 * Server-Side Vercel Blob Integration (Images + JSON State Persistence)
 * - Prefer `BLOB_READ_WRITE_TOKEN` (starts with vercel_blob_rw_).
 * - Works with Public or Private Blob stores.
 * - Private image URLs are exposed through `/api/blob?pathname=...` so the gallery can show them.
 * - Falls back to local `.data/` when Blob is not configured.
 */

import { get, put, type PutBlobResult } from "@vercel/blob";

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

export function blobFailureMessage(error: unknown): string {
  const detail = errorText(error).slice(0, 240);
  if (/suspended|store is blocked|your store is blocked/i.test(detail)) {
    return "El almacén de fotos de Vercel está suspendido. Hay que reactivarlo en Vercel, en Storage: el plan Hobby lo bloquea al pasar el límite gratis y, hasta que vuelva a estar activo, el sitio publicado no puede guardar fotos ni mensajes.";
  }
  if (/token|unauthorized|access denied|forbidden|invalid/i.test(detail)) {
    return "El token de Vercel Blob no pudo escribir el archivo. Revisa BLOB_READ_WRITE_TOKEN en el proyecto publicado.";
  }
  return detail || "El almacén permanente no aceptó el archivo.";
}

function toAppUrl(pathname: string, blob: PutBlobResult): string {
  if (blob.url.includes(".public.")) {
    return blob.url;
  }
  return `/api/blob?pathname=${encodeURIComponent(pathname)}`;
}

function noteIfSuspended(error: unknown): void {
  if (/suspended|store is blocked|your store is blocked/i.test(errorText(error))) {
    skipBlobUntil = Date.now() + 10 * 60_000;
  }
}

async function putWithDetectedAccess(
  pathname: string,
  body: Buffer | string,
  contentType: string
): Promise<{ blob: PutBlobResult; access: BlobAccess }> {
  if (Date.now() < skipBlobUntil) {
    throw new Error("Vercel Blob: This store has been suspended.");
  }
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
      noteIfSuspended(error);
      if (Date.now() < skipBlobUntil) break;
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
    console.error("[blob] upload failed", errorText(error));
    throw new Error(blobFailureMessage(error));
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

  throw new Error(blobFailureMessage(lastError));
}

let stateLoadInFlight: Promise<unknown> | null = null;
let skipBlobUntil = 0;

export async function loadJsonStateFromVercelBlob<T>(): Promise<T | null> {
  if (!isVercelBlobConfigured()) return null;
  if (stateLoadInFlight) return stateLoadInFlight as Promise<T | null>;

  stateLoadInFlight = readCmsState<T>().finally(() => {
    stateLoadInFlight = null;
  });
  return stateLoadInFlight as Promise<T | null>;
}

async function readCmsState<T>(): Promise<T | null> {
  if (Date.now() < skipBlobUntil) return null;
  const token = getToken();
  const accessModes: BlobAccess[] = cachedAccess
    ? [cachedAccess]
    : ["private", "public"];

  // Read the known file directly. list() is an advanced Blob operation and
  // was running on every page view, which suspends the Hobby store.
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
    } catch (error) {
      const detail = errorText(error);
      console.error("[blob] load state failed", access, detail);
      if (/suspended|store is blocked|your store is blocked/i.test(detail)) {
        skipBlobUntil = Date.now() + 10 * 60_000;
        return null;
      }
    }
  }
  return null;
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
