"use client";

import React from "react";
import { History, Clock, FileText, Trash2, Calendar } from "lucide-react";

export interface HistoryItem {
  id: string;
  title: string;
  imageCount: number;
  pdfSize: number; // in bytes
  createdAt: string; // ISO string
}

interface RecentHistoryProps {
  history: HistoryItem[];
  onClear: () => void;
  onRemoveItem: (id: string) => void;
}

export default function RecentHistory({ history, onClear, onRemoveItem }: RecentHistoryProps) {
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  if (history.length === 0) return null;

  return (
    <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-3">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
          <History className="w-4 h-4 text-purple-400" />
          Recent Downloads
        </h3>
        <button
          onClick={onClear}
          className="text-[10px] font-semibold text-red-400 hover:text-red-300 hover:underline transition-colors cursor-pointer"
        >
          Clear History
        </button>
      </div>

      {/* History List */}
      <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
        {history.map((item) => (
          <div
            key={item.id}
            className="group flex justify-between items-center bg-black/20 hover:bg-black/35 border border-white/5 hover:border-white/10 rounded-xl p-3 transition-all"
          >
            {/* Left - Item details */}
            <div className="space-y-1 select-none flex-1 min-w-0 mr-4">
              <div className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <h4 className="text-xs font-semibold text-gray-200 truncate" title={item.title}>
                  {item.title}
                </h4>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-gray-500 font-mono">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(item.createdAt)}
                </span>
                <span>
                  {item.imageCount} {item.imageCount === 1 ? "page" : "pages"}
                </span>
                <span>{formatBytes(item.pdfSize)}</span>
              </div>
            </div>

            {/* Right - Actions */}
            <button
              onClick={() => onRemoveItem(item.id)}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/25 text-red-400 transition-all cursor-pointer"
              title="Remove item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
