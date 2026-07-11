/**
 * Loads an image URL (Blob URL, Data URL, or proxy URL) into an HTMLImageElement.
 */
export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error("Failed to load image element: " + err));
    img.src = url;
  });
}

/**
 * Normalizes an image on the client side using Canvas.
 * Rotates the image, compresses it based on quality settings,
 * and outputs the JPEG ArrayBuffer with final dimensions.
 */
export async function normalizeImageClient(
  url: string,
  rotation: number = 0,
  quality: "Maximum" | "High" | "Medium" = "High"
): Promise<{ bytes: Uint8Array; width: number; height: number; format: "jpeg" }> {
  const img = await loadImage(url);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not create 2d canvas context");
  }

  // Calculate rotated size
  const normalizedRotation = ((rotation % 360) + 360) % 360;
  const is90or270 = normalizedRotation === 90 || normalizedRotation === 270;
  const canvasWidth = is90or270 ? img.naturalHeight : img.naturalWidth;
  const canvasHeight = is90or270 ? img.naturalWidth : img.naturalHeight;

  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  // Position at center, rotate, and draw
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((normalizedRotation * Math.PI) / 180);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  // Determine export parameters
  const mimeType = "image/jpeg";
  let exportQuality = 0.9;
  if (quality === "Medium") exportQuality = 0.7;
  else if (quality === "Maximum") exportQuality = 0.98;

  const blob: Blob | null = await new Promise((res) => {
    canvas.toBlob((b) => res(b), mimeType, exportQuality);
  });

  if (!blob) {
    throw new Error("Canvas export failed");
  }

  const arrayBuffer = await blob.arrayBuffer();
  return {
    bytes: new Uint8Array(arrayBuffer),
    width: canvasWidth,
    height: canvasHeight,
    format: "jpeg",
  };
}

/**
 * Reads image dimensions and formats directly from a client File object.
 */
export function getImageDimensions(file: File): Promise<{ width: number; height: number; format: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        format: file.type.split("/")[1] || "jpeg",
      });
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(new Error("Invalid image file: " + err));
    };
    img.src = url;
  });
}
