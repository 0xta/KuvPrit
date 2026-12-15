import { get, put } from "@vercel/blob";

/**
 * First-party Vercel Blob JSON persistence helper (private store).
 * Activates automatically when BLOB_READ_WRITE_TOKEN (or BLOB_STORE_ID + OIDC) is configured.
 * Uses `useCache: false` on reads so stats updates reflect immediately across serverless instances.
 */
export function isBlobConfigured(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
      (process.env.BLOB_STORE_ID?.trim() &&
        process.env.VERCEL_OIDC_TOKEN?.trim())
  );
}

export async function blobGetJson<T>(pathname: string): Promise<T | null> {
  if (!isBlobConfigured()) return null;
  try {
    const res = await get(pathname, {
      access: "private",
      useCache: false,
    });
    if (!res || res.statusCode !== 200 || !res.stream) {
      return null;
    }
    const text = await new Response(res.stream).text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch (err) {
    console.warn(
      `[blobStore] Failed to read ${pathname}:`,
      err instanceof Error ? err.message : err
    );
    return null;
  }
}

export async function blobSetJson(
  pathname: string,
  value: unknown
): Promise<boolean> {
  if (!isBlobConfigured()) return false;
  try {
    await put(pathname, JSON.stringify(value), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return true;
  } catch (err) {
    console.warn(
      `[blobStore] Failed to write ${pathname}:`,
      err instanceof Error ? err.message : err
    );
    return false;
  }
}
