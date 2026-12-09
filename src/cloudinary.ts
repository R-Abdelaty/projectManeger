import type { CardImage } from "./types";

// From .env (see vite.config.ts envPrefix). The API key is not needed or exposed.
const CLOUD = import.meta.env.CLOUDNAME as string | undefined;
const PRESET = import.meta.env.CLOUDINARY_UPLOAD_PRESET as string | undefined;

export const uploadsReady = Boolean(CLOUD && PRESET);

export const missingSetup = !CLOUD
  ? "CLOUDNAME is missing from .env"
  : !PRESET
    ? "Add CLOUDINARY_UPLOAD_PRESET to .env (an unsigned upload preset) to set pictures"
    : "";

// Unsigned upload straight from the app: no secret is involved.
export async function uploadPicture(file: File): Promise<CardImage> {
  if (!uploadsReady) throw new Error(missingSetup);
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", PRESET!);
  body.append("folder", "project-maneger");
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
    method: "POST",
    body,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message ?? `Upload failed (${res.status})`);
  return { publicId: json.public_id, url: json.secure_url };
}

// Cards are 4:5 (width:height); the crop frame uses the same shape.
export const CARD_ASPECT = 4 / 5;
// On phones, cards are landscape instead (see .card in styles.css).
export const WIDE_ASPECT = 16 / 10;

// A card-sized, auto-format, auto-quality version of the picture.
// With a saved crop, Cloudinary cuts that exact area first; otherwise it picks the subject itself.
// g_auto keeps the subject in view when the shape differs from the saved crop
// (a phone card for a picture cropped before phone crops existed).
export function cardUrl(img: CardImage, width = 900, aspect = CARD_ASPECT) {
  const size = `w_${width},h_${Math.round(width / aspect)}`;
  const c = aspect === WIDE_ASPECT && img.wideCrop ? img.wideCrop : img.crop;
  const steps = c
    ? `c_crop,x_${c.x},y_${c.y},w_${c.width},h_${c.height}/c_fill,g_auto,${size},f_auto,q_auto`
    : `c_fill,g_auto,${size},f_auto,q_auto`;
  return img.url.replace("/image/upload/", `/image/upload/${steps}/`);
}

// The whole picture at its original pixel size (lighter format), for the crop editor.
export const fullUrl = (img: CardImage) => img.url.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
