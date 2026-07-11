"use client";

import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Image as ImageIcon, Sparkles } from "lucide-react";
import { ImageMetadata } from "@/types";
import { getImageDimensions } from "@/lib/images/normalizer";

interface FileDropzoneProps {
  onImagesAdded: (images: ImageMetadata[]) => void;
  maxFiles?: number;
  compact?: boolean;
}

export default function FileDropzone({ onImagesAdded, maxFiles = 500, compact }: FileDropzoneProps) {
  const [isDragActiveLocal, setIsDragActiveLocal] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const newImages: ImageMetadata[] = [];
      
      for (const file of acceptedFiles) {
        try {
          const { width, height, format } = await getImageDimensions(file);
          const url = URL.createObjectURL(file);
          
          newImages.push({
            id: crypto.randomUUID(),
            url,
            name: file.name,
            size: file.size,
            width,
            height,
            format,
            rotation: 0,
          });
        } catch (err) {
          console.error(`Error loading file ${file.name}:`, err);
        }
      }

      if (newImages.length > 0) {
        onImagesAdded(newImages);
      }
    },
    [onImagesAdded]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "image/gif": [".gif"],
      "image/bmp": [".bmp"],
      "image/tiff": [".tiff", ".tif"],
    },
    maxFiles,
  });

  if (compact) {
    return (
      <div
        {...getRootProps()}
        className={`relative overflow-hidden rounded-xl border border-dashed text-center cursor-pointer transition-all duration-300 py-2.5 px-4 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] w-full ${
          isDragActive
            ? "border-purple-500 bg-purple-500/5"
            : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8"
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="w-3.5 h-3.5 text-purple-400" />
        <span className="text-xs font-semibold text-gray-300">
          {isDragActive ? "Drop images here" : "Upload Files"}
        </span>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`relative overflow-hidden rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all duration-300 ${
        isDragActive
          ? "border-purple-500 bg-purple-500/5 shadow-[0_0_20px_rgba(168,85,247,0.15)] scale-99"
          : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8"
      }`}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center space-y-4">
        {/* Glow behind icon */}
        <div className={`relative p-4 rounded-full bg-white/5 transition-transform duration-300 ${isDragActive ? "scale-110 rotate-12" : ""}`}>
          <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-md" />
          <Upload className={`w-8 h-8 relative z-10 ${isDragActive ? "text-purple-400" : "text-gray-400"}`} />
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-white flex items-center justify-center gap-1.5">
            {isDragActive ? "Drop your images here" : "Drag & Drop Images"}
            <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          </h3>
          <p className="text-sm text-gray-400">
            or <span className="text-purple-400 font-medium hover:underline">browse your files</span>
          </p>
        </div>

        <div className="pt-2 text-xs text-gray-500 max-w-md mx-auto space-y-1">
          <p>Supports JPEG, PNG, WEBP, GIF (1st frame), BMP, and TIFF</p>
          <p className="opacity-75">Max 500 images per session (Up to 500MB total)</p>
          <p className="text-purple-500/80 font-mono mt-1">💡 You can also paste copied images directly (Ctrl + V)</p>
        </div>
      </div>
    </div>
  );
}
