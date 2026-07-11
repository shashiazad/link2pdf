"use client";

import React, { useState, useRef } from "react";
import { Trash2, RotateCw, ZoomIn, X, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import { ImageMetadata } from "@/types";

interface PreviewGridProps {
  images: ImageMetadata[];
  onRemove: (id: string) => void;
  onRotate: (id: string, rotation: number) => void;
  onReorder: (dragIndex: number, hoverIndex: number) => void;
  onClearAll: () => void;
  onToggleSelect: (id: string) => void;
}

export default function PreviewGrid({
  images,
  onRemove,
  onRotate,
  onReorder,
  onClearAll,
  onToggleSelect,
}: PreviewGridProps) {
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "Remote";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // HTML5 Drag and Drop handlers
  const handleDragStart = (index: number) => {
    dragItem.current = index;
  };

  const handleDragEnter = (index: number) => {
    dragOverItem.current = index;
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      onReorder(dragItem.current, dragOverItem.current);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Required for drop to trigger
  };

  return (
    <div className="space-y-3">
      {/* Top Header Controls */}
      <div className="flex justify-between items-center bg-white/5 border border-white/8 px-3 py-2 rounded-lg">
        <div className="text-sm font-semibold text-gray-200">
          Selected Images: <span className="text-purple-400 font-mono">{images.filter(img => img.selected !== false).length} / {images.length}</span>
        </div>
        <button
          onClick={onClearAll}
          className="text-xs font-semibold text-red-400 hover:text-red-300 transition-colors hover:underline"
        >
          Clear All
        </button>
      </div>

      {/* Grid Container — auto-fill adapts to any viewport/zoom */}
      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))' }}>
        {images.map((img, idx) => {
          const isDragging = dragItem.current === idx;
          const isSelected = img.selected !== false;

          return (
            <div
              key={img.id}
              draggable
              onDragStart={() => handleDragStart(idx)}
              onDragEnter={() => handleDragEnter(idx)}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              className={`group relative glass-card rounded-xl overflow-hidden flex flex-col transition-all duration-300 border ${
                isDragging 
                  ? "opacity-40 border-purple-500 scale-95" 
                  : isSelected
                  ? "border-white/5 hover:border-purple-500/30 hover:shadow-[0_4px_20px_rgba(168,85,247,0.06)] hover:-translate-y-0.5 cursor-grab active:cursor-grabbing"
                  : "opacity-45 border-white/2 cursor-grab active:cursor-grabbing"
              }`}
            >
              {/* Image Preview Container */}
              <div className="aspect-square bg-black/40 relative overflow-hidden flex items-center justify-center">
                <img
                  src={img.url}
                  alt={img.name}
                  style={{ transform: `rotate(${img.rotation}deg)` }}
                  className="max-w-full max-h-full object-contain transition-transform duration-200 pointer-events-none"
                />

                {/* Checkbox selector */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSelect(img.id);
                  }}
                  className="absolute top-2 right-2 z-10 p-1.5 rounded-lg bg-black/60 border border-white/10 hover:bg-black/80 transition-colors cursor-pointer"
                  title={isSelected ? "Deselect image" : "Select image"}
                >
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                    isSelected
                      ? "bg-purple-600 border-purple-500 text-white"
                      : "border-white/30 text-transparent"
                  }`}>
                    <svg className="w-2.5 h-2.5 fill-current stroke-current" viewBox="0 0 20 20" strokeWidth="2">
                      <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                    </svg>
                  </div>
                </button>

                {/* Badge Index */}
                <div className="absolute top-2 left-2 bg-purple-600/90 text-white font-mono text-[10px] font-bold px-1.5 py-0.5 rounded">
                  {idx + 1}
                </div>

                {/* Cover Overlay Hover Actions */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2.5">
                  <button
                    onClick={() => setZoomUrl(img.url)}
                    title="Zoom Image"
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all transform hover:scale-105"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onRotate(img.id, (img.rotation + 90) % 360)}
                    title="Rotate 90°"
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all transform hover:scale-105"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onRemove(img.id)}
                    title="Remove Image"
                    className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-300 transition-all transform hover:scale-105"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Meta Info */}
              <div className="p-3 space-y-1 bg-black/10 border-t border-white/5 flex-1 flex flex-col justify-between">
                <div className="text-xs font-medium text-gray-200 truncate" title={img.name}>
                  {img.name}
                </div>
                <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono mt-1">
                  <span>
                    {img.width} × {img.height}
                  </span>
                  <span>{formatBytes(img.size)}</span>
                </div>
              </div>

              {/* Left/Right manual reorder arrows for mobile screen accessibility */}
              <div className="flex justify-between items-center bg-black/30 border-t border-white/5 px-2 py-1 text-[9px] text-gray-500 group-hover:text-gray-400 select-none">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (idx > 0) onReorder(idx, idx - 1);
                  }}
                  className="hover:text-white disabled:opacity-30 disabled:hover:text-gray-500"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span>Reorder</span>
                <button
                  type="button"
                  disabled={idx === images.length - 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (idx < images.length - 1) onReorder(idx, idx + 1);
                  }}
                  className="hover:text-white disabled:opacity-30 disabled:hover:text-gray-500"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomUrl && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <button
            onClick={() => setZoomUrl(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={zoomUrl}
            alt="Zoomed view"
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl border border-white/10"
          />
        </div>
      )}
    </div>
  );
}
