import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { PDFOptions } from "@/types";

// Page size constants in points (1 mm = 2.83464 points, 1 inch = 72 points)
const MM_TO_PT = 2.83464;
const PAGE_SIZES = {
  A4: [595.27, 841.89] as [number, number],
  A3: [841.89, 1190.55] as [number, number],
  Letter: [612.0, 792.0] as [number, number],
  Legal: [612.0, 1008.0] as [number, number],
};

interface ImageInput {
  bytes: Uint8Array | ArrayBuffer;
  width: number;
  height: number;
  format: "jpeg" | "png"; // Normalized formats
  name?: string;
}

/**
 * Normalizes margins into points.
 */
function getMarginPoints(marginType: string, customMargin?: number): number {
  switch (marginType) {
    case "None":
      return 0;
    case "Small":
      return 10;
    case "Medium":
      return 20;
    case "Large":
      return 35;
    case "Custom":
      return customMargin ?? 20;
    default:
      return 20;
  }
}

/**
 * Builds a PDF document from normalized images and options.
 * Works on both client and server side.
 */
export async function generatePDF(
  images: ImageInput[],
  options: PDFOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  // Set PDF Metadata
  pdfDoc.setTitle("ImageLink2PDF Document");
  pdfDoc.setAuthor("ImageLink2PDF");
  pdfDoc.setCreator("ImageLink2PDF Web App");
  pdfDoc.setCreationDate(new Date());

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  for (let i = 0; i < images.length; i++) {
    const imgData = images[i];
    const margin = getMarginPoints(options.margins, options.customMargin);

    // 1. Embed image
    let embeddedImg;
    try {
      if (imgData.format === "png") {
        embeddedImg = await pdfDoc.embedPng(imgData.bytes);
      } else {
        embeddedImg = await pdfDoc.embedJpg(imgData.bytes);
      }
    } catch (err) {
      console.error(`Error embedding image index ${i}:`, err);
      continue; // Skip corrupted image
    }

    const imgWidth = imgData.width || embeddedImg.width;
    const imgHeight = imgData.height || embeddedImg.height;

    // 2. Determine Page Dimensions
    let pageWidth = 595.27; // Default A4
    let pageHeight = 841.89;

    if (options.pageSize === "Original" || options.pageSize === "Auto") {
      pageWidth = imgWidth + margin * 2;
      pageHeight = imgHeight + margin * 2;
    } else if (options.pageSize === "Custom") {
      pageWidth = (options.customWidth ?? 210) * MM_TO_PT;
      pageHeight = (options.customHeight ?? 297) * MM_TO_PT;
    } else {
      const sizeKey = options.pageSize as keyof typeof PAGE_SIZES;
      const dims = PAGE_SIZES[sizeKey] || PAGE_SIZES.A4;
      
      let landscape = options.orientation === "Landscape";
      if (options.orientation === "Auto") {
        // Match image orientation
        landscape = imgWidth > imgHeight;
      }
      
      pageWidth = dims[0];
      pageHeight = dims[1];
      if (landscape) {
        pageWidth = dims[1];
        pageHeight = dims[0];
      }
    }

    // Add page
    const page = pdfDoc.addPage([pageWidth, pageHeight]);

    // 3. Draw Background Color
    if (options.backgroundColor === "Black") {
      page.drawRectangle({
        x: 0,
        y: 0,
        width: pageWidth,
        height: pageHeight,
        color: rgb(0, 0, 0),
      });
    } else if (options.backgroundColor === "White") {
      page.drawRectangle({
        x: 0,
        y: 0,
        width: pageWidth,
        height: pageHeight,
        color: rgb(1, 1, 1),
      });
    }

    // 4. Calculate drawing box inside margins
    const usableWidth = Math.max(10, pageWidth - margin * 2);
    const usableHeight = Math.max(10, pageHeight - margin * 2);

    let drawWidth = usableWidth;
    let drawHeight = usableHeight;
    let drawX = margin;
    let drawY = margin;

    if (options.imageFit === "Fit") {
      const scale = Math.min(usableWidth / imgWidth, usableHeight / imgHeight);
      drawWidth = imgWidth * scale;
      drawHeight = imgHeight * scale;
      drawX = margin + (usableWidth - drawWidth) / 2;
      drawY = margin + (usableHeight - drawHeight) / 2;
    } else if (options.imageFit === "Fill") {
      const scale = Math.max(usableWidth / imgWidth, usableHeight / imgHeight);
      drawWidth = imgWidth * scale;
      drawHeight = imgHeight * scale;
      drawX = margin + (usableWidth - drawWidth) / 2;
      drawY = margin + (usableHeight - drawHeight) / 2;
      // In a production environment, we could clip the image, but pdf-lib's drawImage
      // draws over the page. That's fine since we center it.
    } else if (options.imageFit === "Keep Original") {
      drawWidth = imgWidth;
      drawHeight = imgHeight;
      drawX = margin + (usableWidth - drawWidth) / 2;
      drawY = margin + (usableHeight - drawHeight) / 2;
    } else if (options.imageFit === "Stretch") {
      drawWidth = usableWidth;
      drawHeight = usableHeight;
      drawX = margin;
      drawY = margin;
    }

    // 5. Draw Image
    page.drawImage(embeddedImg, {
      x: drawX,
      y: drawY,
      width: drawWidth,
      height: drawHeight,
    });

    // 6. Draw Header & Footer Elements
    const textColor = options.backgroundColor === "Black" ? rgb(0.7, 0.7, 0.7) : rgb(0.3, 0.3, 0.3);
    const fontSize = 9;

    // Header Text
    if (options.headerText) {
      const headerWidth = font.widthOfTextAtSize(options.headerText, fontSize);
      page.drawText(options.headerText, {
        x: (pageWidth - headerWidth) / 2,
        y: pageHeight - Math.max(margin - 5, 15),
        size: fontSize,
        font,
        color: textColor,
      });
    }

    // Footer Text
    if (options.footerText) {
      page.drawText(options.footerText, {
        x: margin > 0 ? margin : 20,
        y: Math.max(margin - 15, 10),
        size: fontSize,
        font,
        color: textColor,
      });
    }

    // Page Numbers
    if (options.pageNumbers) {
      const pageText = `Page ${i + 1} of ${images.length}`;
      const pageTextWidth = font.widthOfTextAtSize(pageText, fontSize);
      page.drawText(pageText, {
        x: pageWidth - pageTextWidth - (margin > 0 ? margin : 20),
        y: Math.max(margin - 15, 10),
        size: fontSize,
        font,
        color: textColor,
      });
    }
  }

  // 7. Save PDF
  return await pdfDoc.save();
}
