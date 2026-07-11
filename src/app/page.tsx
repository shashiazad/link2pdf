"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, FileImage, Trash2, Keyboard } from "lucide-react";
import FileDropzone from "@/components/uploader/file-dropzone";
import URLInput from "@/components/uploader/url-input";
import PreviewGrid from "@/components/preview/preview-grid";
import PDFSettings from "@/components/settings/pdf-settings";
import ProgressDialog, { ProgressStep } from "@/components/dialogs/progress-dialog";
import RecentHistory, { HistoryItem } from "@/components/history/recent-history";
import { ImageMetadata, PDFOptions } from "@/types";
import { normalizeImageClient, getImageDimensions } from "@/lib/images/normalizer";
import { generatePDF } from "@/lib/pdf/generator";

export default function Home() {
  const [images, setImages] = useState<ImageMetadata[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [pdfOptions, setPdfOptions] = useState<PDFOptions>({
    pageSize: "A4",
    orientation: "Auto",
    margins: "Medium",
    imageFit: "Fit",
    quality: "High",
    compression: "Medium",
    pageNumbers: true,
    backgroundColor: "White",
  });

  // Progress State
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([]);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("pdf_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch {
        localStorage.removeItem("pdf_history");
      }
    }
  }, []);

  // Set up global Clipboard Paste listener (Ctrl + V)
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedImages: ImageMetadata[] = [];

      for (const item of Array.from(items)) {
        if (item.type.indexOf("image") === 0) {
          const file = item.getAsFile();
          if (file) {
            try {
              const { width, height, format } = await getImageDimensions(file);
              const url = URL.createObjectURL(file);
              pastedImages.push({
                id: crypto.randomUUID(),
                url,
                name: `pasted-image-${Date.now()}.${format}`,
                size: file.size,
                width,
                height,
                format,
                rotation: 0,
              });
            } catch (err) {
              console.error("Failed to parse pasted image:", err);
            }
          }
        }
      }

      if (pastedImages.length > 0) {
        setImages((prev) => [...prev, ...pastedImages]);
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  // Keyboard Shortcuts (Ctrl + O triggers dropzone file explorer, Delete clears list)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl + O or Cmd + O
      if ((e.ctrlKey || e.metaKey) && e.key === "o") {
        e.preventDefault();
        const dropzoneInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (dropzoneInput) {
          dropzoneInput.click();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Image actions
  const handleImagesAdded = (newImages: ImageMetadata[]) => {
    setImages((prev) => [...prev, ...newImages]);
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target && target.url.startsWith("blob:")) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((img) => img.id !== id);
    });
  };

  const handleRotateImage = (id: string, rotation: number) => {
    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, rotation } : img)));
  };

  const handleToggleSelectImage = (id: string) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, selected: img.selected === false ? true : false } : img))
    );
  };

  const handleReorder = (dragIndex: number, hoverIndex: number) => {
    setImages((prev) => {
      const updated = [...prev];
      const draggedItem = updated[dragIndex];
      updated.splice(dragIndex, 1);
      updated.splice(hoverIndex, 0, draggedItem);
      return updated;
    });
  };

  const handleClearAll = () => {
    images.forEach((img) => {
      if (img.url.startsWith("blob:")) {
        URL.revokeObjectURL(img.url);
      }
    });
    setImages([]);
  };

  // Compile and generate PDF locally on the client
  const handleGeneratePDF = async () => {
    const selectedImages = images.filter((img) => img.selected !== false);
    if (selectedImages.length === 0) return;
    setIsGenerating(true);
    setGenerationError(null);
    setProgressPercentage(5);

    const initialSteps: ProgressStep[] = [
      { label: "Preparing image resources...", status: "running" },
      { label: "Normalizing sizes & rotations...", status: "idle" },
      { label: "Arranging page layouts...", status: "idle" },
      { label: "Compiling PDF document...", status: "idle" },
      { label: "Finalizing download package...", status: "idle" },
    ];
    setProgressSteps(initialSteps);

    try {
      // Step 1: Prepare
      await new Promise((res) => setTimeout(res, 400));
      setProgressSteps((prev) => [
        { ...prev[0], status: "done" },
        { ...prev[1], status: "running" },
        ...prev.slice(2),
      ]);
      setProgressPercentage(20);

      // Step 2: Normalize image files via canvas
      const normalizedImages = [];
      for (let i = 0; i < selectedImages.length; i++) {
        const img = selectedImages[i];
        try {
          const res = await normalizeImageClient(img.url, img.rotation, pdfOptions.quality);
          normalizedImages.push({
            bytes: res.bytes,
            width: res.width,
            height: res.height,
            format: res.format,
            name: img.name,
          });
        } catch (err) {
          console.error(`Failed to normalize image index ${i}:`, err);
        }

        // Dynamically advance percentage based on image index
        const progressOffset = Math.floor(20 + (40 * (i + 1)) / selectedImages.length);
        setProgressPercentage(progressOffset);
      }

      if (normalizedImages.length === 0) {
        throw new Error("No images could be successfully read or processed.");
      }

      setProgressSteps((prev) => [
        prev[0],
        { ...prev[1], status: "done" },
        { ...prev[2], status: "running" },
        ...prev.slice(3),
      ]);
      setProgressPercentage(65);
      await new Promise((res) => setTimeout(res, 300));

      // Step 3: Layout / Compile
      setProgressSteps((prev) => [
        prev[0],
        prev[1],
        { ...prev[2], status: "done" },
        { ...prev[3], status: "running" },
        ...prev.slice(4),
      ]);
      setProgressPercentage(75);

      const pdfBytes = await generatePDF(normalizedImages, pdfOptions);

      setProgressSteps((prev) => [
        prev[0],
        prev[1],
        prev[2],
        { ...prev[3], status: "done" },
        { ...prev[4], status: "running" },
      ]);
      setProgressPercentage(90);

      // Step 4: Download
      const blob = new Blob([pdfBytes as any], { type: "application/pdf" });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      const downloadName = `imagelink2pdf-${Date.now()}.pdf`;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      setProgressSteps((prev) => [
        prev[0],
        prev[1],
        prev[2],
        prev[3],
        { ...prev[4], status: "done" },
      ]);
      setProgressPercentage(100);

      // Trigger Confetti explosion
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#a855f7", "#6366f1", "#ec4899", "#ffffff"],
      });

      // Save history log
      const logItem: HistoryItem = {
        id: crypto.randomUUID(),
        title: downloadName,
        imageCount: selectedImages.length,
        pdfSize: blob.size,
        createdAt: new Date().toISOString(),
      };

      setHistory((prev) => {
        const next = [logItem, ...prev].slice(0, 30); // Limit to 30 records
        localStorage.setItem("pdf_history", JSON.stringify(next));
        return next;
      });

      // Hide modal after completion
      setTimeout(() => {
        setIsGenerating(false);
      }, 1000);

    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Failed to generate PDF document.");
      setProgressSteps((prev) =>
        prev.map((s) => (s.status === "running" ? { ...s, status: "error" } : s))
      );
    }
  };

  // ZIP download simulation (triggers download of all images individually)
  const handleZipDownload = () => {
    const selected = images.filter((img) => img.selected !== false);
    if (selected.length === 0) return;
    selected.forEach((img, idx) => {
      const link = document.createElement("a");
      link.href = img.url;
      link.download = `${idx + 1}-${img.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  // History action
  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem("pdf_history");
  };

  const handleRemoveHistoryItem = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      localStorage.setItem("pdf_history", JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="border-b border-white/5 bg-black/40 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <FileImage className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white tracking-tight">ImageLink<span className="text-purple-400">2PDF</span></span>
              <span className="ml-1.5 text-[10px] font-semibold bg-white/5 border border-white/8 text-purple-300 px-1.5 py-0.5 rounded-full uppercase">Beta</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:flex items-center gap-1 text-[11px] text-gray-500 bg-white/2 border border-white/5 rounded-lg px-2 py-1 font-mono">
              <Keyboard className="w-3.5 h-3.5" /> Ctrl + V to Paste
            </span>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 z-10">
        
        {/* Hero Section */}
        <section className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Convert Public Images & Links into <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-indigo-400 to-pink-400">High-Quality PDFs</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-400 max-w-lg mx-auto">
            Extract galleries, Instagram carousels, direct links, or drop local images. Configured and compressed directly on your device.
          </p>
        </section>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left / Middle: Inputs and Previews */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Input Card */}
            <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-5">
              <URLInput onImagesExtracted={handleImagesAdded} />
              
              <div className="relative flex items-center justify-center py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/5" />
                </div>
                <span className="relative z-10 px-3 bg-[#0d0d12] text-[10px] uppercase font-bold tracking-widest text-gray-500">
                  or upload locally
                </span>
              </div>

              <FileDropzone onImagesAdded={handleImagesAdded} />
            </div>

            {/* Preview Grid */}
            {images.length > 0 ? (
              <PreviewGrid
                images={images}
                onRemove={handleRemoveImage}
                onRotate={handleRotateImage}
                onReorder={handleReorder}
                onClearAll={handleClearAll}
                onToggleSelect={handleToggleSelectImage}
              />
            ) : (
              <div className="glass-card rounded-2xl p-12 text-center border border-white/5 select-none space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mx-auto border border-white/10 text-gray-400">
                  <FileImage className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-semibold text-gray-300">No images added yet</h4>
                <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
                  Pasted image links, Instagram posts, or local files will appear here for formatting.
                </p>
              </div>
            )}
          </div>

          {/* Right Panel: Settings & History */}
          <div className="space-y-6 lg:sticky lg:top-24">
            <PDFSettings
              options={pdfOptions}
              onChange={setPdfOptions}
              onGenerate={handleGeneratePDF}
              onZipExport={handleZipDownload}
              isGenerating={isGenerating}
              disabled={images.filter((img) => img.selected !== false).length === 0}
            />

            <RecentHistory
              history={history}
              onClear={handleClearHistory}
              onRemoveItem={handleRemoveHistoryItem}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/20 py-6 mt-12 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} ImageLink2PDF. Built securely (No server uploads for user files).</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* Progress dialog overlay */}
      <ProgressDialog
        steps={progressSteps}
        percentage={progressPercentage}
        isOpen={isGenerating}
        error={generationError}
        onClose={() => setIsGenerating(false)}
      />
    </div>
  );
}
