import { ExtractedImage } from "@/types";
import { ImageExtractor } from "./types";
import sharp from "sharp";

export class GenericImageExtractor implements ImageExtractor {
  canHandle(url: string): boolean {
    const cleanUrl = url.split("?")[0].toLowerCase();
    return (
      cleanUrl.endsWith(".jpg") ||
      cleanUrl.endsWith(".jpeg") ||
      cleanUrl.endsWith(".png") ||
      cleanUrl.endsWith(".webp") ||
      cleanUrl.endsWith(".gif") ||
      cleanUrl.endsWith(".bmp") ||
      cleanUrl.endsWith(".svg") ||
      cleanUrl.endsWith(".tiff")
    );
  }

  async extract(url: string): Promise<ExtractedImage[]> {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const metadata = await sharp(buffer).metadata();
      
      const width = metadata.width || 800;
      const height = metadata.height || 600;
      const format = metadata.format || "jpeg";
      
      return [
        {
          url,
          width,
          height,
          mimeType: `image/${format}`,
        },
      ];
    } catch (error) {
      console.error("Error in GenericImageExtractor:", error);
      // Fallback
      return [
        {
          url,
          width: 1024,
          height: 768,
          mimeType: "image/jpeg",
        },
      ];
    }
  }
}
