/**
 * Real client-side perceptual image hashing (64-bit dHash via <canvas>).
 * Detects identical, re-compressed, resized, or near-duplicate before/after uploads
 * without relying on filename string matching or external APIs.
 */

export interface ImageComparisonResult {
  beforeHash: string;
  afterHash: string;
  hammingDistance: number; // 0 = identical, 64 = maximally different
  similarityPercent: number; // 0-100
  isNearDuplicate: boolean;
  isUnrelatedScene: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image for verification"));
    img.src = src;
  });
}

/**
 * Computes a 64-bit difference hash (dHash) returned as a 16-char hex string.
 * Draws the image onto a 9x8 grayscale grid and compares horizontal pixel gradients.
 */
export async function computeDHash(src: string): Promise<string> {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = 9;
  canvas.height = 8;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  ctx.drawImage(img, 0, 0, 9, 8);
  const { data } = ctx.getImageData(0, 0, 9, 8);

  const gray: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    gray.push(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  }

  let bits = "";
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const left = gray[row * 9 + col];
      const right = gray[row * 9 + col + 1];
      bits += left > right ? "1" : "0";
    }
  }

  let hex = "";
  for (let i = 0; i < 64; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

export function hammingDistanceHex(a: string, b: string): number {
  const len = Math.min(a.length, b.length);
  let distance = 0;
  for (let i = 0; i < len; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x > 0) {
      distance += x & 1;
      x >>>= 1;
    }
  }
  return distance + Math.abs(a.length - b.length) * 4;
}

export async function compareBeforeAfterImages(
  beforeSrc: string,
  afterSrc: string
): Promise<ImageComparisonResult | null> {
  if (typeof window === "undefined" || !beforeSrc?.trim() || !afterSrc?.trim()) {
    return null;
  }
  try {
    const [beforeHash, afterHash] = await Promise.all([
      computeDHash(beforeSrc),
      computeDHash(afterSrc),
    ]);
    const hammingDistance = hammingDistanceHex(beforeHash, afterHash);
    const similarityPercent = Math.round(((64 - hammingDistance) / 64) * 100);
    return {
      beforeHash,
      afterHash,
      hammingDistance,
      similarityPercent,
      isNearDuplicate: hammingDistance <= 5,
      isUnrelatedScene: hammingDistance >= 40,
    };
  } catch {
    return null;
  }
}
