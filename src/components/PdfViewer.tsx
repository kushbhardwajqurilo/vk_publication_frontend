"use client";

import React, { useState } from "react";
import { ExternalLink, RotateCw } from "lucide-react";

interface PdfViewerProps {
  streamUrl: string;
  title: string;
  className?: string;
}

export function PdfViewer({ streamUrl, title, className = "" }: PdfViewerProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setRetryCount((c) => c + 1);
  };

  return (
    <div
      className={`relative w-full h-full flex flex-col bg-zinc-950 rounded-lg overflow-hidden ${className}`}
      aria-label={`PDF Reader: ${title}`}
    >
      {/* Compact Top Bar with Native Browser Fallback */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-zinc-900 border-b border-zinc-800 text-zinc-300 text-xs shrink-0">
        <span className="truncate text-zinc-400">
          Native PDF Viewer
        </span>
        <a
          href={streamUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium transition-colors shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#ff641c]" />
          <span>Open PDF in Browser</span>
        </a>
      </div>

      {/* Native PDF Iframe Area */}
      <div className="relative flex-1 min-h-0 w-full bg-zinc-950">
        {loading && !error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-zinc-950 text-zinc-300 text-sm">
            <RotateCw className="w-5 h-5 animate-spin text-[#ff641c]" />
            <span>Loading PDF...</span>
          </div>
        )}

        {error ? (
          <div className="h-full min-h-[240px] flex flex-col items-center justify-center gap-4 text-zinc-300 text-sm p-6 text-center">
            <p className="max-w-md text-red-400">{error}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="px-4 py-2 rounded-lg bg-[#ff641c] hover:bg-[#ff8a26] text-white font-medium text-xs transition-colors cursor-pointer"
              >
                Retry
              </button>
              <a
                href={streamUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium text-xs transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#ff641c]" />
                <span>Open PDF in Browser</span>
              </a>
            </div>
          </div>
        ) : (
          <iframe
            key={`${streamUrl}-${retryCount}`}
            src={streamUrl}
            title={title}
            className="w-full h-full border-0 bg-zinc-900"
            onLoad={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setError(
                "Unable to display this PDF inline. You can open it directly in your browser."
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
