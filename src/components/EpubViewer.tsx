"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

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

  useEffect(() => {
    let active = true;
    setBookData(null);
    setError(null);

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
      className="w-full h-[520px] rounded-lg overflow-hidden bg-white text-zinc-900 select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      <ReactReader
        url={bookData}
        title={title}
        location={location}
        locationChanged={(loc: string) => setLocation(loc)}
        epubOptions={{
          flow: "paginated",
          manager: "default"
        }}
      />
    </div>
  );
}
