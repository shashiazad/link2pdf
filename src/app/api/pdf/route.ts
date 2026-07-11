import { NextRequest, NextResponse } from "next/server";
import { generatePDF } from "@/lib/pdf/generator";
import { validateUrlForSsrf } from "@/lib/validators/url";
import sharp, { PngOptions } from "sharp";

// Increase max payload limit if possible, but default serverless limits apply.
export const maxDuration = 60; // 60s timeout for Vercel Hobby/Pro

async function fetchAndOptimizeImage(
  url: string,
  quality: "Maximum" | "High" | "Medium",
  compression: "None" | "Light" | "Medium" | "Strong"
): Promise<{ bytes: Uint8Array; width: number; height: number; format: "jpeg" | "png" }> {
  // Check if URL is base64 inline image (data:image/...)
  let buffer: Buffer;
  let originalFormat = "jpeg";

  if (url.startsWith("data:image/")) {
    const matches = url.match(/^data:image\/([a-zA-Z+]+);base64,(.+)$/);
    if (!matches || !matches[2]) {
      throw new Error("Invalid inline base64 image data");
    }
    originalFormat = matches[1];
    buffer = Buffer.from(matches[2], "base64");
  } else {
    // Validate remote URL to prevent SSRF
    const isSafe = await validateUrlForSsrf(url);
    if (!isSafe) {
      throw new Error(`Access denied for URL: ${url}`);
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch image from URL: ${url}. Status: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    buffer = Buffer.from(arrayBuffer);
  }

  let pipeline = sharp(buffer);
  let metadata = await pipeline.metadata();
  originalFormat = metadata.format || originalFormat;

  // 1. Determine resizing based on compression
  let maxDim = undefined;
  if (compression === "Strong") maxDim = 1080;
  else if (compression === "Medium") maxDim = 1600;
  else if (compression === "Light") maxDim = 2048;

  if (maxDim && metadata.width && metadata.height) {
    if (metadata.width > maxDim || metadata.height > maxDim) {
      pipeline = pipeline.resize({
        width: metadata.width > metadata.height ? maxDim : undefined,
        height: metadata.width <= metadata.height ? maxDim : undefined,
        fit: "inside",
        withoutEnlargement: true,
      });
    }
  }

  // 2. Determine format and quality
  const isPng = originalFormat === "png" || originalFormat === "svg";
  const outputFormat: "jpeg" | "png" = isPng ? "png" : "jpeg";

  let qualityVal = 90;
  if (quality === "Medium") qualityVal = 70;
  else if (quality === "High") qualityVal = 85;
  else if (quality === "Maximum") qualityVal = 98;

  if (isPng) {
    let pngOptions: PngOptions = { compressionLevel: 6 };
    if (compression === "Strong") pngOptions.compressionLevel = 9;
    else if (compression === "None") pngOptions.compressionLevel = 1;
    pipeline = pipeline.png(pngOptions);
  } else {
    pipeline = pipeline.jpeg({ quality: qualityVal, mozjpeg: true });
  }

  const optimizedBuffer = await pipeline.toBuffer();
  const optimizedMetadata = await sharp(optimizedBuffer).metadata();

  return {
    bytes: new Uint8Array(optimizedBuffer),
    width: optimizedMetadata.width || 800,
    height: optimizedMetadata.height || 600,
    format: outputFormat,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { images, options } = body;

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: "Images list must be a non-empty array of URLs." },
        { status: 400 }
      );
    }

    if (!options) {
      return NextResponse.json(
        { error: "PDF Options are required." },
        { status: 400 }
      );
    }

    console.log(`Starting server-side PDF generation for ${images.length} images...`);

    // Download and optimize images in parallel with concurrency control
    const limit = 5; // Concurrency limit
    const optimizedImages: any[] = [];
    const queue = [...images.map((url, index) => ({ url, index }))];
    const activePromises: Promise<void>[] = [];

    const processItem = async (item: { url: string; index: number }) => {
      try {
        const result = await fetchAndOptimizeImage(
          item.url,
          options.quality || "High",
          options.compression || "Medium"
        );
        optimizedImages[item.index] = result;
      } catch (err: any) {
        console.error(`Failed to process image index ${item.index}:`, err.message);
        // We will skip this image rather than failing the whole PDF, unless all fail
      }
    };

    while (queue.length > 0 || activePromises.length > 0) {
      while (activePromises.length < limit && queue.length > 0) {
        const item = queue.shift()!;
        const p = processItem(item).then(() => {
          activePromises.splice(activePromises.indexOf(p), 1);
        });
        activePromises.push(p);
      }
      await Promise.race(activePromises);
    }

    // Filter out undefined (failed) images
    const finalImages = optimizedImages.filter(Boolean);

    if (finalImages.length === 0) {
      return NextResponse.json(
        { error: "All image downloads failed. Cannot generate PDF." },
        { status: 500 }
      );
    }

    // Generate PDF bytes
    const pdfBytes = await generatePDF(finalImages, options);

    return new Response(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="document.pdf"',
        "Content-Length": pdfBytes.length.toString(),
      },
    });
  } catch (error: any) {
    console.error("PDF generation endpoint error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate PDF." },
      { status: 500 }
    );
  }
}
