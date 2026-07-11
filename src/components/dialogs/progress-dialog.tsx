"use client";

import React from "react";
import { Loader2, CheckCircle2, Circle, AlertTriangle, X } from "lucide-react";

export interface ProgressStep {
  label: string;
  status: "idle" | "running" | "done" | "error";
}

interface ProgressDialogProps {
  steps: ProgressStep[];
  percentage: number;
  isOpen: boolean;
  error?: string | null;
  onClose: () => void;
}

export default function ProgressDialog({
  steps,
  percentage,
  isOpen,
  error,
  onClose,
}: ProgressDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative glass rounded-2xl w-full max-w-md p-6 border border-white/10 shadow-2xl space-y-6">
        
        {/* Close button in case of error */}
        {error && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Header */}
        <div className="text-center space-y-1.5">
          <h3 className="text-lg font-bold text-white">
            {error ? "Processing Failed" : "Generating PDF"}
          </h3>
          <p className="text-xs text-gray-400">
            {error ? "An error occurred during generation" : "Please hold on while we build your document."}
          </p>
        </div>

        {/* Circular or Bar Progress Indicator */}
        {!error && (
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold text-gray-400">
              <span>Overall Progress</span>
              <span className="text-purple-400 font-mono">{percentage}%</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-white/5 rounded-full h-2.5 overflow-hidden border border-white/5">
              <div
                className="bg-gradient-to-r from-purple-600 to-indigo-500 h-full rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(168,85,247,0.5)]"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Step Checklists */}
        <div className="space-y-3.5 bg-black/25 rounded-xl p-4 border border-white/5">
          {steps.map((step, idx) => {
            const isIdle = step.status === "idle";
            const isRunning = step.status === "running";
            const isDone = step.status === "done";
            const isError = step.status === "error";

            return (
              <div
                key={idx}
                className={`flex items-center gap-3 text-sm transition-all duration-200 ${
                  isRunning
                    ? "text-purple-300 font-semibold scale-[1.01]"
                    : isDone
                    ? "text-gray-300"
                    : isError
                    ? "text-red-400 font-semibold"
                    : "text-gray-600"
                }`}
              >
                {/* Step Icon */}
                <div className="shrink-0">
                  {isDone && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                  {isRunning && <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />}
                  {isIdle && <Circle className="w-5 h-5 text-gray-700" />}
                  {isError && <AlertTriangle className="w-5 h-5 text-red-400 animate-bounce" />}
                </div>

                {/* Step Label */}
                <span className="flex-1 leading-none">{step.label}</span>
              </div>
            );
          })}
        </div>

        {/* Error Message Box */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs leading-relaxed">
            <span className="font-bold">Error Details:</span> {error}
          </div>
        )}

        {/* Footer info */}
        {!error && (
          <div className="text-center text-[10px] text-gray-500 font-mono">
            ⚡ Generated directly in your browser. Files never leave your device.
          </div>
        )}
      </div>
    </div>
  );
}
