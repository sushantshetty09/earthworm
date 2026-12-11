export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_DIMENSION = 1600;
const COMPRESS_OVER_BYTES = 1024 * 1024;

/** Returns an error sentence, or null if the file is OK to use. */
export function validateImage(file) {
  if (!file) return 'Please choose a photo.';
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Please use a JPG, PNG or WEBP photo.';
  if (file.size > 20 * 1024 * 1024) return 'This photo is too big. Please pick one under 20 MB.';
  return null;
}

/**
 * Shrinks large photos in the browser (faster uploads on mobile data).
 * Small images are returned untouched. Output is always under 5 MB.
 */
export async function compressImage(file) {
  if (file.size <= COMPRESS_OVER_BYTES) return file;

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  for (const quality of [0.85, 0.7, 0.55]) {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (blob && blob.size <= MAX_UPLOAD_BYTES) {
      return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
    }
  }
  throw new Error('Could not shrink this photo enough. Please try a different one.');
}
