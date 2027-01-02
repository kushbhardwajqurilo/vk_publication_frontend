"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import type { ProtectedDocument } from "@/services/mediaService";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85";

function splitSeasonTitle(title: string): {
  mainTitle: string;
  seasonSuffix: string | null;
} {
  const match = title.match(/^(.*?)\s+(Season\s+\d+)\s*$/i);
  if (!match) {
    return { mainTitle: title, seasonSuffix: null };
  }
  return {
    mainTitle: match[1].trim(),
    seasonSuffix: match[2].trim(),
  };
}

interface HeroCarouselProps {
  books: ProtectedDocument[];
  purchasedIds: string[];
  onExplore: (doc: ProtectedDocument) => void;
  onRead: (doc: ProtectedDocument) => void;
}

export function HeroCarousel({
  books,
  purchasedIds,
  onExplore,
  onRead,
}: HeroCarouselProps) {
  const slides = useMemo(() => books.slice(0, 5), [books]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [brokenCovers, setBrokenCovers] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const slideCount = slides.length;
  const safeIndex = slideCount > 0 ? activeIndex % slideCount : 0;
  const currentDoc = slideCount > 0 ? slides[safeIndex] : null;

  const goToNext = useCallback(() => {
    if (slideCount <= 1) return;
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const goToPrev = useCallback(() => {
    if (slideCount <= 1) return;
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPageHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (
      slideCount <= 1 ||
      isPaused ||
      isHovered ||
      isFocused ||
      isPageHidden ||
      prefersReducedMotion
    ) {
      return;
    }

    const timer = window.setInterval(goToNext, 6000);
    return () => window.clearInterval(timer);
  }, [
    slideCount,
    isPaused,
    isHovered,
    isFocused,
    isPageHidden,
    prefersReducedMotion,
    goToNext,
  ]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (slideCount <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToNext();
    }
  }

  function handleTouchStart(e: React.TouchEvent<HTMLElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLElement>) {
    if (touchStartX.current === null || slideCount <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(delta) < 45) return;
    if (delta < 0) {
      goToNext();
    } else {
      goToPrev();
    }
  }

  if (!currentDoc) {
    return (
      <section className="hero-carousel hero-carousel-empty" aria-label="Featured Ebooks">
        <div className="hero-carousel-backdrop" style={{ backgroundImage: `url("${FALLBACK_COVER}")` }} />
        <div className="hero-carousel-scrim" />
        <div className="hero-carousel-inner">
          <div className="hero-carousel-copy">
            <span className="eyebrow">
              <Sparkles size={13} aria-hidden="true" /> VK PUBLICATIONS
            </span>
            <h1 className="hero-carousel-title">Discover Your Next Great Read</h1>
            <p className="hero-carousel-desc">
              Explore curated digital books in PDF and EPUB formats with instant access across your devices.
            </p>
            <div className="hero-carousel-actions">
              <a href="#books" className="primary-button">
                Browse Catalog <ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const coverSrc =
    !brokenCovers[currentDoc.id] && currentDoc.coverImageUrl
      ? currentDoc.coverImageUrl
      : FALLBACK_COVER;

  const isFree = (currentDoc.price ?? 0) === 0;
  const isOwned = purchasedIds.includes(currentDoc.id);
  const canRead = isFree || isOwned;
  const formats =
    currentDoc.availableFormats && currentDoc.availableFormats.length > 0
      ? currentDoc.availableFormats
      : [currentDoc.fileType ?? "pdf"];
  const { mainTitle, seasonSuffix } = splitSeasonTitle(currentDoc.title);

  return (
    <section
      className="hero-carousel"
      aria-roledescription="carousel"
      aria-label="Featured Ebooks"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="hero-carousel-backdrop"
        style={{ backgroundImage: `url("${coverSrc}")` }}
        aria-hidden="true"
      />
      <div className="hero-carousel-scrim" aria-hidden="true" />

      <div className="hero-carousel-inner" aria-live="polite">
        <div className="hero-carousel-copy">
          <div className="hero-carousel-badges">
            <span className="eyebrow">
              <span className="live-dot" /> FEATURED EBOOK
            </span>
            {currentDoc.genre && (
              <span className="hero-badge-pill">{currentDoc.genre}</span>
            )}
            {formats.map((fmt) => (
              <span key={fmt} className="hero-badge-pill">
                {fmt.toUpperCase()}
              </span>
            ))}
          </div>

          <h1 className="hero-carousel-title" title={currentDoc.title}>
            <span className="hero-carousel-title-main">{mainTitle}</span>
            {seasonSuffix && (
              <span className="hero-carousel-title-season">{seasonSuffix}</span>
            )}
          </h1>

          <p className="hero-carousel-author">
            By <strong>{currentDoc.author || "VK Publications"}</strong>
          </p>

          <p className="hero-carousel-desc">
            {currentDoc.description ||
              "A curated digital publication from VK Publications, ready for instant reading."}
          </p>

          <div className="hero-carousel-meta">
            <span className="hero-price-tag">
              {isFree ? "Free" : `₹${currentDoc.price ?? 0}`}
            </span>
            {isOwned && <span className="hero-owned-tag">Owned</span>}
          </div>

          <div className="hero-carousel-actions">
            {canRead ? (
              <button
                type="button"
                className="primary-button"
                onClick={() => onRead(currentDoc)}
              >
                <BookOpen size={17} aria-hidden="true" />
                <span>Read Now</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className="primary-button"
                onClick={() => onExplore(currentDoc)}
              >
                <ShoppingBag size={17} aria-hidden="true" />
                <span>Explore Ebook · ₹{currentDoc.price ?? 0}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="hero-carousel-artwork">
          <div className="hero-cover-frame">
            <img
              src={coverSrc}
              alt={`${currentDoc.title} cover`}
              className="hero-cover-img"
              loading={safeIndex === 0 ? "eager" : "lazy"}
              fetchPriority={safeIndex === 0 ? "high" : "auto"}
              onError={() =>
                setBrokenCovers((prev) => ({ ...prev, [currentDoc.id]: true }))
              }
            />
          </div>
        </div>
      </div>

      {slideCount > 1 && (
        <div className="hero-carousel-controls">
          <div className="hero-carousel-dots" role="tablist" aria-label="Choose featured ebook">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                className={`hero-dot ${idx === safeIndex ? "is-active" : ""}`}
                onClick={() => setActiveIndex(idx)}
              />
            ))}
          </div>

          <div className="hero-carousel-nav-btns">
            <button
              type="button"
              className="hero-ctrl-btn"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Resume autoplay" : "Pause autoplay"}
              aria-pressed={isPaused}
            >
              {isPaused ? <Play size={15} /> : <Pause size={15} />}
            </button>
            <button
              type="button"
              className="hero-ctrl-btn"
              onClick={goToPrev}
              aria-label="Previous ebook"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="hero-ctrl-btn"
              onClick={goToNext}
              aria-label="Next ebook"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
