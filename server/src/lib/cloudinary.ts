// Cloudinary image hosting for admin product uploads. Configured once from env, so the
// secret key never leaves the server (see docs/security.md, docs/admin.md). `uploadImage`
// streams an in-memory buffer to Cloudinary and resolves to the delivered secure URL.
import { v2 as cloudinary } from 'cloudinary';

import { env } from '../config/env.js';

cloudinary.config({
  cloud_name: env.cloudinaryCloudName,
  api_key: env.cloudinaryApiKey,
  api_secret: env.cloudinaryApiSecret,
});

/** Uploads a raw image buffer and returns its `secure_url`. Rejects on any upload error. */
export async function uploadImage(buffer: Buffer): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'kicks/products', resource_type: 'image' },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error('Cloudinary upload failed'));
          return;
        }
        resolve(result.secure_url);
      },
    );
    stream.end(buffer);
  });
}

/**
 * Extracts the Cloudinary `public_id` (folder path without extension) from a delivery
 * URL. Returns null for URLs that aren't Cloudinary uploads (e.g. seeded Unsplash URLs),
 * so those are simply skipped rather than deleted.
 */
function publicIdFromUrl(url: string): string | null {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match?.[1] ?? null;
}

/**
 * Deletes the given image URLs from Cloudinary (best-effort). Only URLs we uploaded
 * resolve to a public_id; anything else is skipped. Used when a product is removed so
 * its images don't linger in storage.
 */
export async function deleteImages(urls: string[]): Promise<void> {
  const publicIds = urls.map(publicIdFromUrl).filter((id): id is string => id !== null);
  await Promise.all(publicIds.map((id) => cloudinary.uploader.destroy(id)));
}
