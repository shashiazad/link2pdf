"use client";

import React, { useState, useEffect } from "react";
import { Link2, CornerDownLeft, Loader2, AlertCircle, Image as ImageIcon, Globe } from "lucide-react";
import { ImageMetadata } from "@/types";

interface URLInputProps {
  onImagesExtracted: (images: ImageMetadata[]) => void;
  compact?: boolean;
}

export default function URLInput({ onImagesExtracted, compact }: URLInputProps) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detectedType, setDetectedType] = useState<"instagram" | "image" | "gallery" | null>(null);

  useEffect(() => {
    const cleanUrl = url.trim().toLowerCase();
    if (!cleanUrl) {
      setDetectedType(null);
      return;
    }

    if (
      cleanUrl.includes("instagram.com/p/") ||
      cleanUrl.includes("instagram.com/reel/") ||
      cleanUrl.includes("instagram.com/tv/")
    ) {
      setDetectedType("instagram");
    } else if (
      cleanUrl.endsWith(".jpg") ||
      cleanUrl.endsWith(".jpeg") ||
      cleanUrl.endsWith(".png") ||
      cleanUrl.endsWith(".webp") ||
      cleanUrl.endsWith(".gif") ||
      cleanUrl.endsWith(".bmp") ||
      cleanUrl.endsWith(".svg") ||
      cleanUrl.endsWith(".tiff") ||
      cleanUrl.endsWith(".tif")
    ) {
      setDetectedType("image");
    } else {
      setDetectedType("gallery");
    }
  }, [url]);

  const handleFetch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!url.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/images/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to extract images from URL.");
      }

      if (!data.images || data.images.length === 0) {
        throw new Error("No publicly accessible images could be found at this link.");
      }

      // Convert ExtractedImage (server) into client-side ImageMetadata format
      const clientImages: ImageMetadata[] = data.images.map((img: any, idx: number) => {
        // For remote images, we use our proxy endpoint to download them on the client
        // to bypass CORS and load them in PDF documents.
        const proxyUrl = `/api/images/proxy?url=${encodeURIComponent(img.url)}`;
        
        // Extracted file name
        let name = "extracted-image";
        try {
          const parsed = new URL(img.url);
          const pathSegments = parsed.pathname.split("/");
          const lastSegment = pathSegments[pathSegments.length - 1];
          if (lastSegment && lastSegment.includes(".")) {
            name = lastSegment;
          } else {
            name = `image-${idx + 1}.${img.mimeType?.split("/")[1] || "jpg"}`;
          }
        } catch {
          name = `image-${idx + 1}.jpg`;
        }

        return {
          id: crypto.randomUUID(),
          url: proxyUrl, // Wrap with proxy
          name,
          size: 0, // Remote size unknown until fetch
          width: img.width || 1080,
          height: img.height || 1080,
          format: img.mimeType?.split("/")[1] || "jpeg",
          rotation: 0,
        };
      });

      onImagesExtracted(clientImages);
      setUrl(""); // Clear input on success
    } catch (err: any) {
      console.error(err);
      setError(
        err.message ||
        "This content is private or inaccessible. Please provide a publicly accessible URL."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? "w-full" : "space-y-3"}>
      <form onSubmit={handleFetch} className="relative flex items-center w-full">
        <div className={`absolute text-gray-400 ${compact ? "left-3" : "left-4"}`}>
          {detectedType === "instagram" ? (
            <svg className={`${compact ? "w-4 h-4" : "w-5 h-5"} text-pink-500 animate-pulse stroke-current fill-none`} viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          ) : detectedType === "image" ? (
            <ImageIcon className={`${compact ? "w-4 h-4" : "w-5 h-5"} text-blue-400`} />
          ) : detectedType === "gallery" ? (
            <Globe className={`${compact ? "w-4 h-4" : "w-5 h-5"} text-emerald-400`} />
          ) : (
            <Link2 className={`${compact ? "w-4 h-4" : "w-5 h-5"}`} />
          )}
        </div>

        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={compact ? "Paste links..." : "Paste Instagram post, image URL, or web gallery link..."}
          className={`w-full glass-input placeholder:text-gray-500 ${
            compact 
              ? "pl-9 pr-20 py-2 rounded-xl text-xs" 
              : "pl-12 pr-28 py-3.5 rounded-xl text-sm"
          }`}
          disabled={loading}
        />

        <div className="absolute right-2 flex items-center gap-1.5">
          {detectedType && !compact && (
            <span className="hidden sm:inline-block px-2 py-1 rounded-md text-[10px] font-semibold tracking-wide uppercase bg-white/5 text-gray-300">
              {detectedType}
            </span>
          )}
          <button
            type="submit"
            disabled={!url.trim() || loading}
            className={`flex items-center gap-1 transition-all ${
              compact
                ? "px-2.5 py-1 rounded-md text-[10px]"
                : "px-3 py-1.5 rounded-lg text-xs"
            } ${
              url.trim() && !loading
                ? "bg-purple-600 hover:bg-purple-500 text-white cursor-pointer"
                : "bg-white/5 text-gray-500 cursor-not-allowed"
            }`}
          >
            {loading ? (
              <Loader2 className={`${compact ? "w-3 h-3" : "w-3.5 h-3.5"} animate-spin`} />
            ) : (
              <>
                <span>Fetch</span>
                {!compact && <CornerDownLeft className="w-3 h-3 hidden sm:inline" />}
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className={`flex items-start gap-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs leading-relaxed animate-in fade-in slide-in-from-top-1 ${
          compact ? "p-2 mt-2 text-[10px]" : "p-3.5"
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold">Extraction Failed:</span> {error}
          </div>
        </div>
      )}
    </div>
  );
}
