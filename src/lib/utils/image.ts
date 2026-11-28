/**
 * Comprime y redimensiona una imagen en el navegador a WebP antes de subirla a Supabase Storage.
 * Reduce drásticamente el peso para conexiones móviles lentas.
 */
export async function compressImageToWebP(
  file: File,
  maxDimension = 800,
  quality = 0.8
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("No se pudo procesar la imagen en el navegador.");
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        canvas.toBlob(
          (fallbackBlob) => {
            if (fallbackBlob) resolve(fallbackBlob);
            else reject(new Error("No se pudo comprimir la imagen."));
          },
          "image/jpeg",
          quality
        );
      },
      "image/webp",
      quality
    );
  });
}
