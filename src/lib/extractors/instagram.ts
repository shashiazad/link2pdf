import { ExtractedImage } from "@/types";
import { ImageExtractor } from "./types";
import sharp from "sharp";

export class InstagramExtractor implements ImageExtractor {
  canHandle(url: string): boolean {
    const lowerUrl = url.toLowerCase();
    return (
      lowerUrl.includes("instagram.com/p/") ||
      lowerUrl.includes("instagram.com/reel/") ||
      lowerUrl.includes("instagram.com/tv/")
    );
  }

  async extract(url: string): Promise<ExtractedImage[]> {
    try {
      // 1. Extract Post ID
      const matches = url.match(/(?:\/p\/|\/reel\/|\/tv\/)([A-Za-z0-9_-]+)/);
      if (!matches || !matches[1]) {
        throw new Error("Invalid Instagram URL");
      }
      const postId = matches[1];

      // 2. Fetch public embed page
      const embedUrl = `https://www.instagram.com/p/${postId}/embed/captioned/`;
      const response = await fetch(embedUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.5",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch Instagram embed page: ${response.statusText}`);
      }

      const html = await response.text();

      // 3. Search for image URLs in the embed HTML.
      // Instagram embeds contain script tags with JSON data. We can look for `"display_url":"..."` or `"display_resources":[...]` or `display_url` keys.
      const imageUrls: string[] = [];

      // Regex to find "display_url": "https://..." or display_url: 'https://...'
      // Instagram JSON escaped backslashes in URLs, e.g. "https:\/\/..."
      const displayUrlRegex = /"display_url"\s*:\s*"([^"]+)"/g;
      let match;
      while ((match = displayUrlRegex.exec(html)) !== null) {
        const cleanUrl = match[1].replace(/\\/g, "");
        if (cleanUrl.startsWith("http") && !imageUrls.includes(cleanUrl)) {
          imageUrls.push(cleanUrl);
        }
      }

      // If no display_urls found, look for src urls in script data or standard image sources
      if (imageUrls.length === 0) {
        const srcRegex = /"src"\s*:\s*"([^"]+)"/g;
        while ((match = srcRegex.exec(html)) !== null) {
          const cleanUrl = match[1].replace(/\\/g, "");
          if (cleanUrl.startsWith("http") && !imageUrls.includes(cleanUrl) && !cleanUrl.includes("profile_pic")) {
            imageUrls.push(cleanUrl);
          }
        }
      }

      // Fallback: search for standard html img tags
      if (imageUrls.length === 0) {
        const imgTagsRegex = /<img[^>]+src="([^"]+)"/g;
        while ((match = imgTagsRegex.exec(html)) !== null) {
          const cleanUrl = match[1].replace(/&amp;/g, "&");
          if (cleanUrl.startsWith("http") && !imageUrls.includes(cleanUrl) && !cleanUrl.includes("profile_pic")) {
            imageUrls.push(cleanUrl);
          }
        }
      }

      if (imageUrls.length === 0) {
        throw new Error("No images found in Instagram embed content.");
      }

      // 4. Resolve metadata for extracted images
      const extractedImages: ExtractedImage[] = [];

      for (const imgUrl of imageUrls) {
        try {
          const imgResponse = await fetch(imgUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            }
          });
          
          if (!imgResponse.ok) continue;

          const arrayBuffer = await imgResponse.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          const metadata = await sharp(buffer).metadata();

          const width = metadata.width || 1080;
          const height = metadata.height || 1080;
          const format = metadata.format || "jpeg";

          // Exclude profile pictures or small icons (under 160x160 px)
          if (width >= 160 && height >= 160) {
            extractedImages.push({
              url: imgUrl,
              width,
              height,
              mimeType: `image/${format}`,
            });
          }
        } catch (err) {
          console.error(`Failed to resolve metadata for Instagram image ${imgUrl}:`, err);
          // Add default size if request fails
          extractedImages.push({
            url: imgUrl,
            width: 1080,
            height: 1080,
            mimeType: "image/jpeg",
          });
        }
      }

      return extractedImages;
    } catch (error) {
      console.error("Error in InstagramExtractor:", error);
      throw error;
    }
  }
}
