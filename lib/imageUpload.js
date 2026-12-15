// Shared rules for uploaded menu photos (used by the upload route and the image route).

// Biggest file we accept. The browser shrinks photos first, so real uploads are ~100-300 KB.
export const MAX_IMAGE_BYTES = 1_000_000;

// Uploaded pictures are served from this address: /api/images/<24-character id>
export const UPLOADED_IMAGE_PATTERN = /^\/api\/images\/([0-9a-f]{24})$/i;

// If an image link points to one of OUR uploads, return its id. Otherwise null.
export function getUploadedImageId(imageUrl) {
  const match = UPLOADED_IMAGE_PATTERN.exec(String(imageUrl ?? "").trim());
  return match ? match[1] : null;
}

// Work out what kind of picture a file really is by reading its first bytes.
// We never trust the file name or the type the browser claims.
// Only JPEG, PNG and WebP are allowed (no SVG: it can contain scripts).
export function detectImageType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}
