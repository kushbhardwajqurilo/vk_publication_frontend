"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ReactReaderStyle, type IReactReaderStyle } from "react-reader";
import type { Rendition } from "epubjs";

const ReactReader = dynamic(
  () => import("react-reader").then((mod) => mod.ReactReader),
  { ssr: false }
);

interface EpubViewerProps {
  streamUrl: string;
  title: string;
}

export function EpubViewer({ streamUrl, title }: EpubViewerProps) {
  const [bookData, setBookData] = useState<ArrayBuffer | null>(null);
  const [location, setLocation] = useState<string | number>(0);
  const [error, setError] = useState<string | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const renditionRef = useRef<Rendition | null>(null);
  const readerAreaRef = useRef<HTMLDivElement | null>(null);
  const lastSizeRef = useRef<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    let active = true;
    setBookData(null);
    setError(null);
    setLocation(0);
    setAtStart(true);
    setAtEnd(false);
    renditionRef.current = null;
    lastSizeRef.current = { width: 0, height: 0 };

    fetch(streamUrl, { credentials: "include" })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Unable to load EPUB stream.");
        }
        return res.arrayBuffer();
      })
      .then((buf) => {
        if (active) setBookData(buf);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load EPUB.");
        }
      });

    return () => {
      active = false;
    };
  }, [streamUrl]);

  useEffect(() => {
    const el = readerAreaRef.current;
    if (!el || !bookData) return;

    const observer = new ResizeObserver(() => {
      const width = Math.floor(el.clientWidth);
      const height = Math.floor(el.clientHeight);
      if (
        renditionRef.current &&
        width > 0 &&
        height > 0 &&
        (width !== lastSizeRef.current.width ||
          height !== lastSizeRef.current.height)
      ) {
        lastSizeRef.current = { width, height };
        renditionRef.current.resize(width, height);
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [bookData]);

  const customReaderStyles: IReactReaderStyle = useMemo(
    () => ({
      ...ReactReaderStyle,
      container: {
        ...ReactReaderStyle.container,
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        minHeight: 0,
        boxSizing: "border-box",
      },
      readerArea: {
        ...ReactReaderStyle.readerArea,
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        minHeight: 0,
        boxSizing: "border-box",
      },
      reader: {
        ...ReactReaderStyle.reader,
        left: 0,
        right: 0,
        top: 44,
        bottom: 0,
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        minHeight: 0,
        boxSizing: "border-box",
      },
      titleArea: {
        ...ReactReaderStyle.titleArea,
        left: 44,
        right: 16,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      },
      arrow: {
        ...ReactReaderStyle.arrow,
        display: "none",
      },
    }),
    []
  );

  const handlePrev = () => {
    renditionRef.current?.prev();
  };

  const handleNext = () => {
    renditionRef.current?.next();
  };

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-red-400">
        {error}
      </div>
    );
  }

  if (!bookData) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-zinc-400">
        Loading {title}...
      </div>
    );
  }

  return (
    <div
      className="w-full h-full min-w-0 min-h-0 flex flex-col rounded-lg overflow-hidden bg-[#080b13] select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Flexible EPUB Reading Area */}
      <div
        ref={readerAreaRef}
        className="relative flex-1 min-w-0 min-h-0 w-full bg-white text-zinc-900 overflow-hidden"
      >
        <ReactReader
          url={bookData}
          title={title}
          location={location}
          locationChanged={(loc: string) => setLocation(loc)}
          readerStyles={customReaderStyles}
          getRendition={(rendition: Rendition) => {
            renditionRef.current = rendition;
            rendition.themes.default({
              "html, body": {
                "max-width": "100% !important",
                "box-sizing": "border-box !important",
                "overflow-wrap": "break-word !important",
                "word-wrap": "break-word !important",
              },
              "img, svg, figure, video, canvas": {
                "max-width": "100% !important",
                "height": "auto !important",
              },
              "table, pre": {
                "max-width": "100% !important",
                "overflow-x": "auto !important",
              },
              "h1, h2, h3, h4, p, div, span": {
                "max-width": "100% !important",
                "overflow-wrap": "break-word !important",
              },
            });
            rendition.on(
              "relocated",
              (relocatedLoc: { atStart?: boolean; atEnd?: boolean }) => {
                setAtStart(Boolean(relocatedLoc?.atStart));
                setAtEnd(Boolean(relocatedLoc?.atEnd));
              }
            );
          }}
          epubOptions={{
            flow: "paginated",
            manager: "default",
            spread: "none",
          }}
        />
      </div>

      {/* Persistent Mobile-Friendly Navigation Footer */}
      <div className="shrink-0 w-full min-w-0 flex items-center justify-between gap-3 px-3 py-2.5 bg-[#121827] border-t border-zinc-800 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={handlePrev}
          disabled={atStart}
          aria-label="Previous page"
          className="flex-1 sm:flex-none sm:min-w-[130px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Previous</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          disabled={atEnd}
          aria-label="Next page"
          className="flex-1 sm:flex-none sm:min-w-[130px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#ff641c] hover:bg-[#ff8a26] text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}
