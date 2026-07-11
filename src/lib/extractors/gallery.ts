import { ExtractedImage } from "@/types";
import { ImageExtractor } from "./types";
import sharp from "sharp";

export class GalleryExtractor implements ImageExtractor {
  canHandle(url: string): boolean {
    // This is the fallback crawler for generic HTML sites
    const lowerUrl = url.toLowerCase();
    return lowerUrl.startsWith("http://") || lowerUrl.startsWith("https://");
  }

  async extract(url: string): Promise<ExtractedImage[]> {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch HTML page: ${response.statusText}`);
      }

      const html = await response.text();
      const baseUrl = new URL(url);

      const candidates: string[] = [];

      // 1. Regex to find img tag src attribute
      const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
      let match;
      while ((match = imgRegex.exec(html)) !== null) {
        candidates.push(match[1]);
      }

      // 2. Regex to find picture/source srcset tags
      const srcsetRegex = /<source[^>]+srcset=["']([^"']+)["']/gi;
      while ((match = srcsetRegex.exec(html)) !== null) {
        // srcset can be comma separated list, e.g. "image.jpg 1x, image2.jpg 2x"
        const parts = match[1].split(",");
        for (const part of parts) {
          const cleanPart = part.trim().split(" ")[0];
          if (cleanPart) candidates.push(cleanPart);
        }
      }

      // 3. Regex to find OpenGraph og:image tags
      const ogRegex = /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi;
      while ((match = ogRegex.exec(html)) !== null) {
        candidates.push(match[1]);
      }
      const ogRegexAlt = /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/gi;
      while ((match = ogRegexAlt.exec(html)) !== null) {
        candidates.push(match[1]);
      }

      // 4. Resolve relative URLs & filter by names that indicate icons, logos, or styles
      const uniqueUrls: string[] = [];
      const excludeKeywords = ["logo", "icon", "avatar", "nav", "banner", "sprite", "theme", "header", "footer", "button", "pixel", "tracker"];

      for (const rawUrl of candidates) {
        try {
          const absoluteUrl = new URL(rawUrl, baseUrl.href).href;
          const lowerAbsolute = absoluteUrl.toLowerCase();

          // Basic checks
          const hasExcludeKeyword = excludeKeywords.some((keyword) => lowerAbsolute.includes(keyword));
          const isImageExtension = 
            lowerAbsolute.endsWith(".jpg") ||
            lowerAbsolute.endsWith(".jpeg") ||
            lowerAbsolute.endsWith(".png") ||
            lowerAbsolute.endsWith(".webp") ||
            lowerAbsolute.endsWith(".gif") ||
            lowerAbsolute.endsWith(".bmp") ||
            lowerAbsolute.endsWith(".svg") ||
            lowerAbsolute.endsWith(".tiff");

          if (!uniqueUrls.includes(absoluteUrl) && !hasExcludeKeyword && (isImageExtension || rawUrl.startsWith("http"))) {
            uniqueUrls.push(absoluteUrl);
          }
        } catch {
          // Skip invalid URLs
        }
      }

      // 5. Fetch metadata for these candidates and filter out small images (< 300x300 px)
      // Limit concurrency to 10 parallel fetches
      const extractedImages: ExtractedImage[] = [];
      const maxCandidatesToCheck = 40; // Don't check more than 40 images to avoid timeouts
      const checkList = uniqueUrls.slice(0, maxCandidatesToCheck);

      const fetchMetadata = async (imgUrl: string) => {
        try {
          const imgResponse = await fetch(imgUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            },
            signal: AbortSignal.timeout(4000), // 4s timeout per image fetch
          });

          if (!imgResponse.ok) return;

          // Check content-type header if possible to verify it's an image
          const contentType = imgResponse.headers.get("content-type");
          if (contentType && !contentType.startsWith("image/")) {
            return;
          }

          const arrayBuffer = await imgResponse.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          const metadata = await sharp(buffer).metadata();

          const width = metadata.width || 0;
          const height = metadata.height || 0;
          const format = metadata.format || "jpeg";

          // Keep images larger than 300x300 px
          if (width >= 300 && height >= 300) {
            extractedImages.push({
              url: imgUrl,
              width,
              height,
              mimeType: `image/${format}`,
            });
          }
        } catch (err) {
          // If metadata check fails, don't throw, just skip or add if it looks like a direct content image
          console.error(`Skipping gallery candidate ${imgUrl} due to metadata error:`, err);
        }
      };

      // Perform checks with a simple queue
      const queue = [...checkList];
      const activePromises: Promise<void>[] = [];
      const concurrency = 6;

      while (queue.length > 0 || activePromises.length > 0) {
        while (activePromises.length < concurrency && queue.length > 0) {
          const item = queue.shift()!;
          const promise = fetchMetadata(item).then(() => {
            activePromises.splice(activePromises.indexOf(promise), 1);
          });
          activePromises.push(promise);
        }
        await Promise.race(activePromises);
      }

      return extractedImages;
    } catch (error) {
      console.error("Error in GalleryExtractor:", error);
      throw error;
    }
  }
}
