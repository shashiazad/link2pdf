export interface PDFOptions {
  pageSize: "A4" | "A3" | "Letter" | "Legal" | "Original" | "Auto" | "Custom";
  customWidth?: number; // in mm
  customHeight?: number; // in mm
  orientation: "Portrait" | "Landscape" | "Auto";
  margins: "None" | "Small" | "Medium" | "Large" | "Custom";
  customMargin?: number; // in pt
  imageFit: "Fit" | "Fill" | "Stretch" | "Keep Original";
  quality: "Maximum" | "High" | "Medium";
  compression: "None" | "Light" | "Medium" | "Strong";
  pageNumbers: boolean;
  headerText?: string;
  footerText?: string;
  backgroundColor: "White" | "Black" | "Transparent";
}

export interface ImageMetadata {
  id: string;
  url: string; // Blob URL on client, or public URL / proxy URL
  name: string;
  size: number; // in bytes
  width: number;
  height: number;
  format: string; // e.g. jpeg, png, webp, svg, gif, bmp, tiff
  rotation: number; // 0, 90, 180, 270 degrees
  selected?: boolean; // toggle selection for PDF compilation
}

export interface ExtractedImage {
  url: string;
  width: number;
  height: number;
  mimeType?: string;
}
