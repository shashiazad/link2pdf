"use client";

import React from "react";
import { PDFOptions } from "@/types";
import { Settings2, FileText, LayoutGrid, Sliders, Type, Palette } from "lucide-react";

interface PDFSettingsProps {
  options: PDFOptions;
  onChange: (options: PDFOptions) => void;
  onGenerate: () => void;
  onZipExport?: () => void;
  isGenerating: boolean;
  disabled: boolean;
}

export default function PDFSettings({
  options,
  onChange,
  onGenerate,
  onZipExport,
  isGenerating,
  disabled,
}: PDFSettingsProps) {
  
  const handleOptionChange = <K extends keyof PDFOptions>(key: K, value: PDFOptions[K]) => {
    onChange({ ...options, [key]: value });
  };

  return (
    <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-6 flex flex-col justify-between h-full max-h-[85vh] overflow-y-auto">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-white/5 pb-4">
          <Settings2 className="w-5 h-5 text-purple-400" />
          <h2 className="text-md font-bold text-white uppercase tracking-wider">PDF Options</h2>
        </div>

        {/* Section 1: Page Size & Orientation */}
        <div className="space-y-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-purple-400" />
            Page Configuration
          </h3>

          {/* Page Size */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300">Page Size</label>
            <select
              value={options.pageSize}
              onChange={(e) => handleOptionChange("pageSize", e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-purple-500"
            >
              <option value="A4">A4 (Standard)</option>
              <option value="A3">A3 (Large)</option>
              <option value="Letter">Letter</option>
              <option value="Legal">Legal</option>
              <option value="Original">Original Image Size</option>
              <option value="Auto">Auto-Fit to Image</option>
              <option value="Custom">Custom Dimensions</option>
            </select>
          </div>

          {/* Custom Size Inputs */}
          {options.pageSize === "Custom" && (
            <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="space-y-1.5">
                <label className="text-[10px] font-medium text-gray-400">Width (mm)</label>
                <input
                  type="number"
                  value={options.customWidth || ""}
                  onChange={(e) => handleOptionChange("customWidth", Number(e.target.value))}
                  placeholder="210"
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-medium text-gray-400">Height (mm)</label>
                <input
                  type="number"
                  value={options.customHeight || ""}
                  onChange={(e) => handleOptionChange("customHeight", Number(e.target.value))}
                  placeholder="297"
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          )}

          {/* Orientation */}
          {options.pageSize !== "Original" && options.pageSize !== "Auto" && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Orientation</label>
              <div className="grid grid-cols-3 gap-2">
                {(["Portrait", "Landscape", "Auto"] as const).map((orient) => (
                  <button
                    key={orient}
                    type="button"
                    onClick={() => handleOptionChange("orientation", orient)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${
                      options.orientation === orient
                        ? "bg-purple-600/20 border-purple-500 text-purple-200"
                        : "bg-black/20 border-white/5 text-gray-400 hover:border-white/10"
                    }`}
                  >
                    {orient}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Image Layout & Margins */}
        <div className="space-y-4 pt-2 border-t border-white/5">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <LayoutGrid className="w-3.5 h-3.5 text-purple-400" />
            Image Layout & Fit
          </h3>

          {/* Image Fit */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300">Image Fit</label>
            <select
              value={options.imageFit}
              onChange={(e) => handleOptionChange("imageFit", e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-purple-500"
            >
              <option value="Fit">Fit Aspect Ratio (No Crop)</option>
              <option value="Fill">Fill Page (Centered crop)</option>
              <option value="Stretch">Stretch to Page</option>
              <option value="Keep Original">Original Resolution</option>
            </select>
          </div>

          {/* Margins */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300">Margins</label>
            <select
              value={options.margins}
              onChange={(e) => handleOptionChange("margins", e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-purple-500"
            >
              <option value="None">None (0px)</option>
              <option value="Small">Small (10px)</option>
              <option value="Medium">Medium (20px)</option>
              <option value="Large">Large (35px)</option>
              <option value="Custom">Custom Margin</option>
            </select>
          </div>

          {options.margins === "Custom" && (
            <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <label className="text-[10px] font-medium text-gray-400">Margin Size (points)</label>
              <input
                type="number"
                value={options.customMargin || ""}
                onChange={(e) => handleOptionChange("customMargin", Number(e.target.value))}
                placeholder="20"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-purple-500"
              />
            </div>
          )}
        </div>

        {/* Section 3: Compression & Quality */}
        <div className="space-y-4 pt-2 border-t border-white/5">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-purple-400" />
            Quality & Compression
          </h3>

          <div className="grid grid-cols-2 gap-3">
            {/* Image Quality */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Quality</label>
              <select
                value={options.quality}
                onChange={(e) => handleOptionChange("quality", e.target.value as any)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-purple-500"
              >
                <option value="Maximum">Maximum</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>
            </div>

            {/* Compression */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300">Compression</label>
              <select
                value={options.compression}
                onChange={(e) => handleOptionChange("compression", e.target.value as any)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-purple-500"
              >
                <option value="None">None</option>
                <option value="Light">Light</option>
                <option value="Medium">Medium</option>
                <option value="Strong">Strong</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Headers, Footers & Background */}
        <div className="space-y-4 pt-2 border-t border-white/5">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-purple-400" />
            Headers & Page Numbers
          </h3>

          {/* Page Numbers */}
          <div className="flex items-center justify-between py-1">
            <label className="text-xs font-medium text-gray-300">Draw Page Numbers</label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={options.pageNumbers}
                onChange={(e) => handleOptionChange("pageNumbers", e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white"></div>
            </label>
          </div>

          {/* Header Text */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300">Header Text (Optional)</label>
            <input
              type="text"
              value={options.headerText || ""}
              onChange={(e) => handleOptionChange("headerText", e.target.value)}
              placeholder="e.g. History Notes Chapter 1"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Footer Text */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300">Footer Text (Optional)</label>
            <input
              type="text"
              value={options.footerText || ""}
              onChange={(e) => handleOptionChange("footerText", e.target.value)}
              placeholder="e.g. Created with ImageLink2PDF"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Background Color */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-purple-400" />
              Background Color
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["White", "Black", "Transparent"] as const).map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleOptionChange("backgroundColor", color)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${
                    options.backgroundColor === color
                      ? "bg-purple-600/20 border-purple-500 text-purple-200"
                      : "bg-black/20 border-white/5 text-gray-400 hover:border-white/10"
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Generation Buttons */}
      <div className="pt-6 border-t border-white/5 space-y-2 mt-6">
        <button
          onClick={onGenerate}
          disabled={disabled || isGenerating}
          className={`w-full py-3 px-4 rounded-xl text-sm font-semibold tracking-wide transition-all ${
            disabled || isGenerating
              ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/5"
              : "bg-purple-600 hover:bg-purple-500 hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] text-white font-bold cursor-pointer border border-purple-500"
          }`}
        >
          {isGenerating ? "Compiling PDF..." : "Generate PDF"}
        </button>

        {onZipExport && (
          <button
            onClick={onZipExport}
            disabled={disabled || isGenerating}
            className={`w-full py-2 px-4 rounded-xl text-xs font-semibold tracking-wide transition-all ${
              disabled || isGenerating
                ? "bg-white/2 text-gray-600 cursor-not-allowed"
                : "bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white cursor-pointer"
            }`}
          >
            Download Images (ZIP)
          </button>
        )}
      </div>
    </div>
  );
}
