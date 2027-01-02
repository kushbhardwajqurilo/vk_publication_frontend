"use client";

import React from "react";
import { BookOpen, FileText, Smartphone, X, Download } from "lucide-react";
import { EbookFormat, ProtectedDocument, ReadingProgressEntry } from "@/services/mediaService";

interface FormatSelectorModalProps {
  book: ProtectedDocument | null;
  progress?: ReadingProgressEntry;
  canDownloadFormat: (book: ProtectedDocument, format: EbookFormat) => boolean;
  onSelectFormat: (book: ProtectedDocument, format: EbookFormat) => void;
  onDownloadFormat: (book: ProtectedDocument, format: EbookFormat) => void;
  onClose: () => void;
}

export function FormatSelectorModal({
  book,
  progress,
  canDownloadFormat,
  onSelectFormat,
  onDownloadFormat,
  onClose
}: FormatSelectorModalProps) {
  if (!book) return null;

  const formats = book.availableFormats && book.availableFormats.length > 0
    ? book.availableFormats
    : [book.fileType ?? "pdf"];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="format-selector-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#121827] p-6 text-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close format selector"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-semibold uppercase tracking-wider text-[#ff8a26]">
          Choose Reading Format
        </p>
        <h3 id="format-selector-title" className="mt-1 line-clamp-2 text-lg font-bold text-white">
          {book.title}
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Your purchase includes access to all available formats. Switch anytime.
        </p>

        <div className="mt-5 space-y-3">
          {formats.includes("epub") && (
            <div className="rounded-xl border border-[#ff641c]/30 bg-[#192235] p-4 transition hover:border-[#ff641c]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-lg bg-[#ff641c]/15 p-2 text-[#ff8a26]">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">EPUB Reader</span>
                      <span className="rounded-full bg-[#ff641c]/20 px-2 py-0.5 text-[10px] font-semibold text-[#ff8a26]">
                        Recommended for Mobile
                      </span>
                      {progress?.lastFormat === "epub" && (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Last used
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Responsive, reflowable text that adapts cleanly to any screen size.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectFormat(book, "epub")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#ff641c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#ff7a3d]"
                >
                  <BookOpen className="h-4 w-4" />
                  {progress?.lastFormat === "epub" ? "Continue in EPUB" : "Read EPUB"}
                </button>
                {canDownloadFormat(book, "epub") && (
                  <button
                    type="button"
                    onClick={() => onDownloadFormat(book, "epub")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
                    title="Download EPUB"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {formats.includes("pdf") && (
            <div className="rounded-xl border border-white/10 bg-[#192235] p-4 transition hover:border-white/25">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-lg bg-sky-500/15 p-2 text-sky-400">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">PDF Reader</span>
                      {progress?.lastFormat === "pdf" && (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Last used
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Original fixed page layout, ideal for desktop reading and exact formatting.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectFormat(book, "pdf")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <BookOpen className="h-4 w-4" />
                  {progress?.lastFormat === "pdf" ? "Continue in PDF" : "Read PDF"}
                </button>
                {canDownloadFormat(book, "pdf") && (
                  <button
                    type="button"
                    onClick={() => onDownloadFormat(book, "pdf")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
                    title="Download PDF"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
