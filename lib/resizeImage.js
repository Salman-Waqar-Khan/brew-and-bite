// Browser-only helper: shrinks a photo before it is uploaded.
// A phone photo can be 5 MB+. A menu tile only needs ~900 pixels, so we scale it
// down and save it as a JPEG (about 100-300 KB). This also removes hidden camera
// data (like GPS location) from the picture.

const MAX_SIDE = 900; // longest side in pixels
const JPEG_QUALITY = 0.85;

export async function resizeImage(file) {
  // Decode the picture the browser understands (JPG, PNG, WebP...).
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("We couldn't read that file. Please choose a JPG, PNG or WebP photo.");
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff"; // transparent PNG areas become white, not black
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY)
  );
  if (!blob) throw new Error("We couldn't process that photo. Please try another one.");
  return blob;
}
