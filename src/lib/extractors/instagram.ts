import { ExtractedImage } from "@/types";
import { ImageExtractor } from "./types";
import sharp from "sharp";
// @ts-ignore
import { instagram } from "@jerrycoder/instagram-api";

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
      // Clean query parameters to avoid payload issues
      const cleanUrl = url.split("?")[0];
      
      console.log(`Extracting Instagram post via library: ${cleanUrl}`);
      const data = await instagram(cleanUrl);
      
      if (!data || !data.total_media) {
        throw new Error("This content is private or inaccessible. Please provide a publicly accessible URL.");
      }

      const totalMedia = Number(data.total_media);
      const imageUrls: string[] = [];

      for (let i = 1; i <= totalMedia; i++) {
        const imgUrl = data[`media_url_${i}`];
        
        // Filter out videos (if it ends with .mp4 or contains video keywords)
        if (imgUrl) {
          const lowerImgUrl = imgUrl.toLowerCase();
          const isVideo = lowerImgUrl.includes(".mp4") || lowerImgUrl.includes("video") || lowerImgUrl.includes("token=ey");
          
          // Wait! The jerrycoder api returns high quality downloads. For images it might wrap them in download endpoints.
          // In the scratch output, the images URLs look like:
          // https://dl.snapcdn.app/saveinsta?token=...
          // If the token wraps a .heic or dst-jpg image, it is an image! Let's look at the filename in the payload or the token.
          // Wait, in the token object decoded, it has: "url": "https://scontent.cdninstagram.com/...n.heic?stp=dst-jpg..."
          // So it resolves to JPEG image!
          // Therefore, the jerrycoder library returns image download links. Let's make sure we include them.
          // Let's check: if we filter out video only:
          if (!lowerImgUrl.includes(".mp4")) {
            imageUrls.push(imgUrl);
          }
        }
      }

      if (imageUrls.length === 0) {
        throw new Error("No images found in this Instagram post (it may contain videos only).");
      }

      // Resolve metadata for extracted images in parallel
      const extractedImages: ExtractedImage[] = [];

      const fetchMetadata = async (imgUrl: string) => {
        try {
          const imgResponse = await fetch(imgUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            },
            signal: AbortSignal.timeout(7000), // 7s timeout per image fetch
          });
          
          if (!imgResponse.ok) {
            // Fallback dimensions if fetch fails
            extractedImages.push({
              url: imgUrl,
              width: 1080,
              height: 1080,
              mimeType: "image/jpeg",
            });
            return;
          }

          const arrayBuffer = await imgResponse.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          const metadata = await sharp(buffer).metadata();

          extractedImages.push({
            url: imgUrl,
            width: metadata.width || 1080,
            height: metadata.height || 1080,
            mimeType: `image/${metadata.format || "jpeg"}`,
          });
        } catch (err) {
          console.error(`Failed to resolve metadata for Instagram image:`, err);
          // Fallback dimensions
          extractedImages.push({
            url: imgUrl,
            width: 1080,
            height: 1080,
            mimeType: "image/jpeg",
          });
        }
      };

      // Query in parallel
      await Promise.all(imageUrls.map(url => fetchMetadata(url)));

      return extractedImages;
    } catch (error: any) {
      console.error("Error in InstagramExtractor:", error);
      throw new Error(error.message || "This content is private or inaccessible. Please provide a publicly accessible URL.");
    }
  }
}
