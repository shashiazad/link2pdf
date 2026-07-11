import { ExtractedImage } from "@/types";

export interface ImageExtractor {
  canHandle(url: string): boolean;
  extract(url: string): Promise<ExtractedImage[]>;
}
