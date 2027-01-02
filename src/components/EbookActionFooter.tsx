"use client";

import { BookOpen, Download, Lock, ShoppingBag } from "lucide-react";

interface EbookActionFooterProps {
  price?: number;
  fileType?: "pdf" | "epub";
  availableFormats?: ("pdf" | "epub")[];
  isOwned: boolean;
  allowDownload: boolean;
  isDownloading?: boolean;
  onRead: () => void;
  onDownload: () => void;
  onBuy: () => void;
}

export function EbookActionFooter({
  price = 0,
  fileType = "pdf",
  availableFormats,
  isOwned,
  allowDownload,
  isDownloading = false,
  onRead,
  onDownload,
  onBuy,
}: EbookActionFooterProps) {
  const formats = availableFormats && availableFormats.length > 0 ? availableFormats : [fileType];
  const formatLabel = formats.map((f) => f.toUpperCase()).join(" + ");
  const isFree = price === 0;
  const canAccess = isFree || isOwned;

  return (
    <div className="ebook-card-footer">
      <div className="ebook-price-row">
        <span className="ebook-price-value">
          {isFree ? "Free" : `₹${price}`}
        </span>
        <span
          className={`ebook-ownership-badge ${
            canAccess ? "is-owned" : "is-unpurchased"
          }`}
        >
          {isFree ? "Free" : isOwned ? "Owned" : "Paid"}
        </span>
      </div>

      <div className="ebook-actions-stack">
        {canAccess ? (
          <>
            <button
              type="button"
              onClick={onRead}
              className="ebook-btn-primary"
            >
              <BookOpen size={16} aria-hidden="true" />
              <span>Read Now</span>
            </button>

            {allowDownload ? (
              <button
                type="button"
                disabled={isDownloading}
                onClick={onDownload}
                className="ebook-btn-secondary"
              >
                <Download size={16} aria-hidden="true" />
                <span>
                  {isDownloading
                    ? "Downloading..."
                    : formats.length > 1
                      ? "Download"
                      : `Download ${formatLabel}`}
                </span>
              </button>
            ) : (
              <div
                className="ebook-readonly-indicator"
                aria-label="Read only"
              >
                <Lock size={14} aria-hidden="true" />
                <span>Read only</span>
              </div>
            )}
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onBuy}
              className="ebook-btn-primary"
            >
              <ShoppingBag size={16} aria-hidden="true" />
              <span>Buy Now</span>
            </button>
            <div className="ebook-readonly-indicator" aria-hidden="true">
              <span>
                {formats.length > 1
                  ? "All formats included"
                  : `Instant ${formatLabel} access`}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
