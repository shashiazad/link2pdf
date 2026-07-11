"use client";

import React, { useState } from "react";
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
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const handleOptionChange = <K extends keyof PDFOptions>(key: K, value: PDFOptions[K]) => {
    onChange({ ...options, [key]: value });
  };

  return (
    <div className="glass-card rounded-xl p-4 border border-white/5 space-y-4 flex flex-col justify-between h-full select-none text-xs">
      <div className="space-y-3 min-h-0 flex-1 pr-0.5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
          <div className="flex items-center gap-1.5">
            <Settings2 className="w-4 h-4 text-purple-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">PDF Options</h2>
          </div>
          <span className="text-[10px] text-gray-500 font-mono">Config</span>
        </div>

        {/* Configurations in 2-column grids */}
        <div className="grid grid-cols-2 gap-3">
          {/* Page Size */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400">Page Size</label>
            <select
              value={options.pageSize}
              onChange={(e) => handleOptionChange("pageSize", e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="A4">A4 (Standard)</option>
              <option value="A3">A3</option>
              <option value="Letter">Letter</option>
              <option value="Legal">Legal</option>
              <option value="Original">Original Size</option>
              <option value="Auto">Auto-Fit</option>
              <option value="Custom">Custom Size</option>
            </select>
          </div>

          {/* Orientation */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400">Orientation</label>
            <select
              value={options.orientation}
              disabled={options.pageSize === "Original" || options.pageSize === "Auto"}
              onChange={(e) => handleOptionChange("orientation", e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-purple-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <option value="Portrait">Portrait</option>
              <option value="Landscape">Landscape</option>
              <option value="Auto">Auto-Detect</option>
            </select>
          </div>
        </div>

        {/* Custom Dimensions */}
        {options.pageSize === "Custom" && (
          <div className="grid grid-cols-2 gap-3 animate-in fade-in duration-150">
            <div className="space-y-1">
              <label className="text-[10px] text-gray-500">Width (mm)</label>
              <input
                type="number"
                value={options.customWidth || ""}
                onChange={(e) => handleOptionChange("customWidth", Number(e.target.value))}
                placeholder="210"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-purple-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-gray-500">Height (mm)</label>
              <input
                type="number"
                value={options.customHeight || ""}
                onChange={(e) => handleOptionChange("customHeight", Number(e.target.value))}
                placeholder="297"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {/* Image Fit */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400">Image Fit</label>
            <select
              value={options.imageFit}
              onChange={(e) => handleOptionChange("imageFit", e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="Fit">Fit Aspect</option>
              <option value="Fill">Fill Page</option>
              <option value="Stretch">Stretch</option>
              <option value="Keep Original">Original Res</option>
            </select>
          </div>

          {/* Margins */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400">Margins</label>
            <select
              value={options.margins}
              onChange={(e) => handleOptionChange("margins", e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="None">None</option>
              <option value="Small">Small (10px)</option>
              <option value="Medium">Medium (20px)</option>
              <option value="Large">Large (35px)</option>
              <option value="Custom">Custom</option>
            </select>
          </div>
        </div>

        {/* Custom Margin Input */}
        {options.margins === "Custom" && (
          <div className="space-y-1 animate-in fade-in duration-150">
            <label className="text-[10px] text-gray-500">Margin size (pt)</label>
            <input
              type="number"
              value={options.customMargin || ""}
              onChange={(e) => handleOptionChange("customMargin", Number(e.target.value))}
              placeholder="20"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-purple-500"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {/* Quality */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400">Quality</label>
            <select
              value={options.quality}
              onChange={(e) => handleOptionChange("quality", e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="Maximum">Max DPI</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
            </select>
          </div>

          {/* Compression */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400">Compression</label>
            <select
              value={options.compression}
              onChange={(e) => handleOptionChange("compression", e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="None">None</option>
              <option value="Light">Light</option>
              <option value="Medium">Medium</option>
              <option value="Strong">Strong</option>
            </select>
          </div>
        </div>

        {/* Collapsible Advanced Option Drawer/Accordion */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full py-1.5 px-2 bg-white/3 border border-white/5 hover:bg-white/5 rounded-lg text-[9px] text-purple-400 font-bold uppercase tracking-wider flex items-center justify-between cursor-pointer transition-colors"
          >
            <span>Advanced Layout Options</span>
            <span>{showAdvanced ? "▲" : "▼"}</span>
          </button>

          {showAdvanced && (
            <div className="mt-2 p-2.5 rounded-lg bg-black/30 border border-white/5 space-y-3 animate-in fade-in duration-150">
              {/* Background Color */}
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-gray-400">Background Color</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["White", "Black", "Transparent"] as const).map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => handleOptionChange("backgroundColor", color)}
                      className={`py-1 rounded-md text-[10px] font-medium border transition-all ${
                        options.backgroundColor === color
                          ? "bg-purple-600/20 border-purple-500 text-purple-300"
                          : "bg-black/20 border-white/5 text-gray-500 hover:border-white/10"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Draw Page Numbers */}
              <div className="flex items-center justify-between py-0.5 border-t border-white/5 pt-1.5">
                <span className="text-[10px] font-medium text-gray-400">Draw Page Numbers</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.pageNumbers}
                    onChange={(e) => handleOptionChange("pageNumbers", e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-white/10 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white"></div>
                </label>
              </div>

              {/* Header Text */}
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-gray-400">Header Text (Optional)</label>
                <input
                  type="text"
                  value={options.headerText || ""}
                  onChange={(e) => handleOptionChange("headerText", e.target.value)}
                  placeholder="Header text..."
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 placeholder:text-gray-600 focus:outline-none"
                />
              </div>

              {/* Footer Text */}
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-gray-400">Footer Text (Optional)</label>
                <input
                  type="text"
                  value={options.footerText || ""}
                  onChange={(e) => handleOptionChange("footerText", e.target.value)}
                  placeholder="Footer text..."
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-200 placeholder:text-gray-600 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Generation Buttons */}
      <div className="pt-2 border-t border-white/5 space-y-1.5 flex-shrink-0">
        <button
          onClick={onGenerate}
          disabled={disabled || isGenerating}
          className={`w-full py-2.5 px-3 rounded-lg text-xs font-semibold tracking-wide transition-all ${
            disabled || isGenerating
              ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/5"
              : "bg-purple-600 hover:bg-purple-500 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] text-white font-bold cursor-pointer border border-purple-500"
          }`}
        >
          {isGenerating ? "Compiling PDF..." : "Generate PDF"}
        </button>

        {onZipExport && (
          <button
            onClick={onZipExport}
            disabled={disabled || isGenerating}
            className={`w-full py-1.5 px-3 rounded-lg text-[10px] font-semibold tracking-wide transition-all ${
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
