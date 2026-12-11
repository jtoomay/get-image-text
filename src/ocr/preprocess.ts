const MAX_SIDE = 5000;

/**
 * Prepares a screenshot for OCR: enlarges it (screen text is small), converts
 * it to greyscale, and inverts it when the background is dark, because the
 * recogniser is most accurate with dark text on a light background.
 */
export async function prepareImage(file: Blob): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("The file couldn't be opened as an image.");
  }

  const longest = Math.max(bitmap.width, bitmap.height);
  const scale = Math.min(2, MAX_SIDE / longest);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error("The browser couldn't prepare the image.");
  context.imageSmoothingQuality = 'high';
  // A white base so transparent areas don't turn black.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = image.data;
  let total = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const grey = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
    pixels[i] = pixels[i + 1] = pixels[i + 2] = grey;
    total += grey;
  }
  const isDark = total / (pixels.length / 4) < 128;
  if (isDark) {
    for (let i = 0; i < pixels.length; i += 4) {
      pixels[i] = pixels[i + 1] = pixels[i + 2] = 255 - pixels[i];
    }
  }
  context.putImageData(image, 0, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The browser couldn't prepare the image."))),
      'image/png',
    );
  });
}
