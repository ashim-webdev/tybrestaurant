/**
 * CLOUDINARY — stores the dish photos uploaded in /admin.
 *
 * Uses Cloudinary's signed REST API directly (no SDK). Settings in .env.local:
 *   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
 *   CLOUDINARY_FOLDER (optional, defaults to "talent-yummy-bite/menu")
 */
import { createHash } from "crypto";

export function hasCloudinary() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
  );
}

function env() {
  if (!hasCloudinary()) throw new Error("Cloudinary is not configured");
  return {
    cloud: process.env.CLOUDINARY_CLOUD_NAME!,
    key: process.env.CLOUDINARY_API_KEY!,
    secret: process.env.CLOUDINARY_API_SECRET!,
    folder: process.env.CLOUDINARY_FOLDER || "talent-yummy-bite/menu",
  };
}

/** Cloudinary signature: sorted "k=v&k=v" params + API secret, SHA-1. */
function sign(params: Record<string, string>, secret: string) {
  const base = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(base + secret).digest("hex");
}

export async function uploadImage(data: Buffer, contentType: string) {
  const c = env();
  const params = { folder: c.folder, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new FormData();
  body.set("file", new Blob([new Uint8Array(data)], { type: contentType }));
  body.set("api_key", c.key);
  body.set("signature", sign(params, c.secret));
  for (const [k, v] of Object.entries(params)) body.set(k, v);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/upload`, { method: "POST", body });
  const json = (await res.json()) as { secure_url?: string; public_id?: string; error?: { message: string } };
  if (!res.ok || !json.secure_url || !json.public_id) {
    throw new Error(`Cloudinary upload failed: ${json.error?.message ?? res.status}`);
  }
  return { url: json.secure_url, publicId: json.public_id };
}

export async function deleteImage(publicId: string) {
  const c = env();
  const params = { public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new FormData();
  body.set("api_key", c.key);
  body.set("signature", sign(params, c.secret));
  for (const [k, v] of Object.entries(params)) body.set(k, v);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/destroy`, { method: "POST", body });
  if (!res.ok) console.error("[cloudinary] delete failed for", publicId, res.status);
}

/** Delivery URL with automatic format/quality and a sensible width for the cards. */
export function cardImageUrl(url: string) {
  return url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_700/");
}
