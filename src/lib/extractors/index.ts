import { ExtractedImage } from "@/types";
import { GenericImageExtractor } from "./generic";
import { InstagramExtractor } from "./instagram";
import { GalleryExtractor } from "./gallery";
import { ImageExtractor } from "./types";

export class ImageSourceProvider {
  private extractors: ImageExtractor[];

  constructor() {
    this.extractors = [
      new GenericImageExtractor(),
      new InstagramExtractor(),
      new GalleryExtractor(), // Fallback
    ];
  }

  async extract(url: string): Promise<ExtractedImage[]> {
    // 1. Sanitize & validate URL
    let targetUrl = url.trim();
    if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
      targetUrl = "https://" + targetUrl;
    }

    try {
      new URL(targetUrl);
    } catch {
      throw new Error("Invalid URL format");
    }

    // 2. Select extractor and run
    for (const extractor of this.extractors) {
      if (extractor.canHandle(targetUrl)) {
        console.log(`Using extractor: ${extractor.constructor.name} for URL: ${targetUrl}`);
        const images = await extractor.extract(targetUrl);
        
        // De-duplicate final images by URL
        const seen = new Set<string>();
        const deduped: ExtractedImage[] = [];
        for (const img of images) {
          if (!seen.has(img.url)) {
            seen.add(img.url);
            deduped.push(img);
          }
        }
        
        return deduped;
      }
    }

    throw new Error("No suitable image extractor found for this URL");
  }
}

export const imageSourceProvider = new ImageSourceProvider();
export type { ImageExtractor } from "./types";
export type { ExtractedImage } from "@/types";
