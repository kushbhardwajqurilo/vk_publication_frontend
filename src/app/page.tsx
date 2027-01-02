"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { EpubViewer } from "@/components/EpubViewer";
import { EbookActionFooter } from "@/components/EbookActionFooter";
import { FormatSelectorModal } from "@/components/FormatSelectorModal";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { PdfViewer } from "@/components/PdfViewer";
import { authService, CurrentUser } from "@/services/authService";
import {
  EbookFormat,
  mediaService,
  ProtectedDocument,
  ReadingProgressEntry
} from "@/services/mediaService";
import {
  ArrowRight, Bell, BookOpen, BookText, Check, ChevronDown,
  Download, Flame, Headphones, Heart, Library, LogOut, Menu,
  Search, ShieldCheck, ShoppingBag, Sparkles, Star, UserRound, X, Zap
} from "lucide-react";

type Ebook = {
  id: number;
  title: string;
  author: string;
  genre: string;
  rating: string;
  pages: string;
  format: string;
  price: string;
  image: string;
  language: string;
  description: string;
};

const ebooks: Ebook[] = [
  {
    id: 1,
    title: "The Silent Archive",
    author: "A. K. Verma",
    genre: "Mystery · Thriller",
    rating: "4.8",
    pages: "340 pages",
    format: "EPUB · PDF",
    price: "₹249",
    language: "English",
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85",
    description: "An archivist uncovers a forgotten manuscript that rewrites the history of a coastal city."
  },
  {
    id: 2,
    title: "Atomic Habits Guide",
    author: "R. Mehta",
    genre: "Self-Help · Productivity",
    rating: "4.9",
    pages: "260 pages",
    format: "EPUB · Kindle",
    price: "₹199",
    language: "English",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=85",
    description: "Practical daily systems for building lasting focus, clarity, and creative momentum."
  },
  {
    id: 3,
    title: "Monsoon Letters",
    author: "Neha Kapoor",
    genre: "Romance · Fiction",
    rating: "4.6",
    pages: "295 pages",
    format: "EPUB · PDF",
    price: "₹179",
    language: "Hindi",
    image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=85",
    description: "Two strangers exchange handwritten letters across rainy train stations and find a second chance."
  },
  {
    id: 4,
    title: "Quantum Horizons",
    author: "Dr. S. Iyer",
    genre: "Sci-Fi · Technology",
    rating: "4.7",
    pages: "380 pages",
    format: "EPUB · PDF",
    price: "₹299",
    language: "English",
    image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=85",
    description: "A physicist races against time when a quantum simulation begins predicting real-world events."
  },
  {
    id: 5,
    title: "The Amber Kingdom",
    author: "Vikram Sen",
    genre: "Fantasy · Adventure",
    rating: "4.8",
    pages: "420 pages",
    format: "EPUB · Kindle",
    price: "₹279",
    language: "English",
    image: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=900&q=85",
    description: "An ancient desert realm awakens when a young cartographer decodes a lost star map."
  },
  {
    id: 6,
    title: "Midnight in Shimla",
    author: "K. Malhotra",
    genre: "Horror · Mystery",
    rating: "4.5",
    pages: "245 pages",
    format: "PDF · EPUB",
    price: "₹159",
    language: "Hindi",
    image: "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=900&q=85",
    description: "A winter caretaker at a hillside library discovers footsteps that lead nowhere."
  }
];

const formats = ["All Formats", "EPUB", "PDF", "Kindle"];

const upcomingEbooks = [
  {
    id: 101,
    title: "Echoes of Tomorrow",
    genre: "Sci-Fi · Mystery",
    release: "Releasing Next Month",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 102,
    title: "The Design Mindset",
    genre: "Business · Creativity",
    release: "Coming Soon",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 103,
    title: "The Golden Note",
    genre: "Fiction · Drama",
    release: "Coming Soon",
    image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80"
  }
];

export default function HomePage() {
  const [selectedFormat, setSelectedFormat] = useState("All Formats");
  const [formatOpen, setFormatOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [selectedBook, setSelectedBook] = useState<Ebook | null>(null);
  const [catalogBooks, setCatalogBooks] = useState<ProtectedDocument[]>([]);
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [readingDoc, setReadingDoc] = useState<ProtectedDocument | null>(null);
  const [readingFormat, setReadingFormat] = useState<EbookFormat>("pdf");
  const [formatSelectorDoc, setFormatSelectorDoc] = useState<ProtectedDocument | null>(null);
  const [readingProgress, setReadingProgress] = useState<Record<string, ReadingProgressEntry>>({});
  const [detailDoc, setDetailDoc] = useState<ProtectedDocument | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  function getDocFormats(doc: ProtectedDocument): EbookFormat[] {
    if (doc.availableFormats && doc.availableFormats.length > 0) {
      return doc.availableFormats;
    }
    return [doc.fileType ?? "pdf"];
  }

  function canDownloadFormat(doc: ProtectedDocument, format: EbookFormat): boolean {
    if (!currentUser || !purchasedIds.includes(doc.id)) return false;
    const fmtMeta = doc.formats?.[format];
    if (fmtMeta) return fmtMeta.allowDownload === true;
    return doc.allowDownload === true;
  }

  function canDownload(doc: ProtectedDocument): boolean {
    return getDocFormats(doc).some((fmt) => canDownloadFormat(doc, fmt));
  }

  function startReading(doc: ProtectedDocument, format: EbookFormat) {
    setFormatSelectorDoc(null);
    setDetailDoc(null);
    setReadingFormat(format);
    setReadingDoc(doc);
    if (currentUser) {
      setReadingProgress((prev) => ({
        ...prev,
        [doc.id]: { ...prev[doc.id], lastFormat: format, updatedAt: new Date().toISOString() }
      }));
      void mediaService.updateReadingProgress(doc.id, { lastFormat: format });
    }
  }

  function openReader(doc: ProtectedDocument, explicitFormat?: EbookFormat) {
    if (explicitFormat) {
      startReading(doc, explicitFormat);
      return;
    }
    const formats = getDocFormats(doc);
    if (formats.length <= 1) {
      startReading(doc, formats[0] ?? "pdf");
      return;
    }
    setFormatSelectorDoc(doc);
  }

  async function handleDownloadBook(doc: ProtectedDocument, explicitFormat?: EbookFormat) {
    const formats = getDocFormats(doc);
    const targetFormat =
      explicitFormat ??
      formats.find((f) => canDownloadFormat(doc, f)) ??
      formats[0] ??
      "pdf";
    if (!canDownloadFormat(doc, targetFormat) || downloadingId === doc.id) return;
    setDownloadingId(doc.id);
    try {
      const res = await fetch(mediaService.getFormatDownloadUrl(doc.id, targetFormat), {
        method: "GET",
        credentials: "include"
      });
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || contentType.includes("application/json")) {
        const errData = (await res.json().catch(() => null)) as { message?: string } | null;
        setNotice(errData?.message || "Unable to download this ebook.");
        return;
      }
      const blob = await res.blob();
      const safeName = doc.title.replace(/[^a-zA-Z0-9._-]/g, "_");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeName}.${targetFormat}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setNotice("Download failed. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  }

  useEffect(() => {
    mediaService.getCatalog().then((res) => {
      if (res.ok && res.data) {
        setCatalogBooks(res.data.documents);
      }
    });
    mediaService.getMyPurchases().then((res) => {
      if (res.ok && res.data) {
        setPurchasedIds(res.data.purchasedBooks);
      }
    });
    authService.getMe().then((u) => {
      setCurrentUser(u);
    });
  }, []);

  async function handleBuyBook(doc: ProtectedDocument) {
    const orderRes = await mediaService.createPaymentOrder(doc.id);
    if (!orderRes.ok || !orderRes.data) {
      if (orderRes.message?.toLowerCase().includes("log in")) {
        window.location.href = "/login";
        return;
      }
      setNotice(orderRes.message || "Could not initiate payment.");
      return;
    }

    const { orderId, amount, currency, keyId, bookTitle } = orderRes.data;
    const RazorpayCtor = (window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;

    if (!RazorpayCtor) {
      setNotice("Razorpay checkout is loading. Please try again in a moment.");
      return;
    }

    const rzp = new RazorpayCtor({
      key: keyId,
      amount,
      currency,
      name: "VK Publications",
      description: bookTitle,
      order_id: orderId,
      prefill: currentUser
        ? { name: currentUser.fullName, email: currentUser.email, contact: currentUser.mobile }
        : undefined,
      theme: { color: "#dc2626" },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        const verifyRes = await mediaService.verifyPayment({
          documentId: doc.id,
          ...response
        });
        if (!verifyRes.ok) {
          setNotice(verifyRes.message || "Payment verification failed.");
          return;
        }
        setPurchasedIds((prev) => (prev.includes(doc.id) ? prev : [...prev, doc.id]));
        if (doc.allowDownload === true) {
          setNotice(`"${doc.title}" purchased! Starting download...`);
          void handleDownloadBook(doc);
        } else {
          setNotice(`"${doc.title}" purchased! You can now read it in your library.`);
        }
      }
    });

    rzp.open();
  }

  const filteredBooks = useMemo(() => {
    return ebooks.filter((book) => {
      const matchesQuery = `${book.title} ${book.author} ${book.genre} ${book.language}`
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesFilter =
        activeFilter === "All" || book.genre.toLowerCase().includes(activeFilter.toLowerCase());
      const matchesFormat =
        selectedFormat === "All Formats" || book.format.toLowerCase().includes(selectedFormat.toLowerCase());
      return matchesQuery && matchesFilter && matchesFormat;
    });
  }, [query, activeFilter, selectedFormat]);

  function toggleFavorite(id: number) {
    setFavorites((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  }

  useEffect(() => {
    if (!selectedBook) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedBook(null);
    };
    window.addEventListener("keydown", onKeyDown);
    useEffect(() => {
    const hasOpenModal = Boolean(selectedBook || detailDoc || readingDoc);
    if (!hasOpenModal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    async function handleLogout() {
    await authService.logout();
    setCurrentUser(null);
    setPurchasedIds([]);
    setMobileMenu(false);
  }

  return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedBook, detailDoc, readingDoc]);

  async function handleLogout() {
    await authService.logout();
    setCurrentUser(null);
    setPurchasedIds([]);
    setMobileMenu(false);
  }

  return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedBook]);

  useEffect(() => {
    const hasOpenModal = Boolean(selectedBook || detailDoc || readingDoc);
    if (!hasOpenModal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    async function handleLogout() {
    await authService.logout();
    setCurrentUser(null);
    setPurchasedIds([]);
    setMobileMenu(false);
  }

  return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedBook, detailDoc, readingDoc]);

  async function handleLogout() {
    await authService.logout();
    setCurrentUser(null);
    setPurchasedIds([]);
    setMobileMenu(false);
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="VK Publications home">
          <span className="brand-mark">
            <BookOpen size={25} strokeWidth={2.5} />
          </span>
          <span className="brand-copy">
            <strong>
              VK<span>Publications</span>
            </strong>
            <small>Your Story. Your Moment.</small>
          </span>
        </a>

        <nav className={`main-nav ${mobileMenu ? "nav-open" : ""}`}>
          {currentUser && (
            <div className="mobile-nav-auth mobile-nav-user">
              <div className="mobile-nav-user-avatar" aria-hidden="true">
                <UserRound size={18} />
              </div>
              <div className="mobile-nav-user-info">
                <small>Welcome back</small>
                <strong>{currentUser.fullName}</strong>
              </div>
            </div>
          )}

          <a className="nav-active" href="#" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#books" onClick={() => setMobileMenu(false)}>Ebooks</a>
          <a href="#experience" onClick={() => setMobileMenu(false)}>Benefits</a>
          <a href="#offers" onClick={() => setMobileMenu(false)}>Offers</a>
          <a
            href="#library"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenu(false);
              showNotice("Your purchased ebooks will appear here after you sign in.");
            }}
          >
            My Library
          </a>

          {currentUser ? (
            <div className="mobile-nav-auth mobile-nav-logout-wrap">
              <button
                type="button"
                className="mobile-nav-logout"
                onClick={() => void handleLogout()}
              >
                <LogOut size={16} aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="mobile-nav-auth mobile-nav-guest">
              <Link
                href="/login"
                className="mobile-nav-login-btn"
                onClick={() => setMobileMenu(false)}
              >
                <UserRound size={16} aria-hidden="true" />
                <span>Login</span>
              </Link>
              <Link
                href="/signup"
                className="mobile-nav-signup-btn"
                onClick={() => setMobileMenu(false)}
              >
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </nav>

        <div className="header-actions">
          <div className="city-wrap">
            <button
              className="city-pill"
              onClick={() => setFormatOpen(!formatOpen)}
              aria-expanded={formatOpen}
            >
              <BookText size={16} /> <span>{selectedFormat}</span> <ChevronDown size={14} />
            </button>
            {formatOpen && (
              <div className="city-menu">
                {formats.map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setSelectedFormat(item);
                      setFormatOpen(false);
                    }}
                  >
                    {item}
                    {selectedFormat === item && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className="icon-button"
            aria-label="Search"
            onClick={() => document.getElementById("book-search")?.focus()}
          >
            <Search size={19} />
          </button>
          {currentUser ? (
            <div className="user-session-bar">
              <span className="user-greeting" title={currentUser.fullName}>
                Hi, {currentUser.fullName}
              </span>
              <button
                type="button"
                className="logout-button"
                onClick={() => void handleLogout()}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link className="login-button" href="/login">
              <UserRound size={16} /> Login / Sign Up
            </Link>
          )}
        </div>
        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
          aria-expanded={mobileMenu}
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <HeroCarousel
        books={catalogBooks}
        purchasedIds={purchasedIds}
        onExplore={(doc) => setDetailDoc(doc)}
        onRead={(doc) => openReader(doc)}
      />

      <section className="search-panel" aria-label="Find ebooks">
        <div className="search-city">
          <BookText size={21} />
          <div>
            <small>FORMAT</small>
            <strong>{selectedFormat}</strong>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="search-divider" />
        <div className="search-input-wrap">
          <Search size={21} />
          <input
            id="book-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ebooks, authors, genres or languages..."
          />
        </div>
        <button
          className="search-button"
          onClick={() => document.getElementById("books")?.scrollIntoView({ behavior: "smooth" })}
        >
          Search <ArrowRight size={16} />
        </button>
      </section>

      <section className="movies-section" id="books">
        <div className="section-heading">
          <div>
            <span className="section-line" />
            <div>
              <h2>Bestselling Ebooks</h2>
              <p>Instant download in EPUB, PDF, and Kindle formats.</p>
            </div>
          </div>
          <a
            href="#books"
            onClick={() => {
              setQuery("");
              setActiveFilter("All");
              setSelectedFormat("All Formats");
            }}
          >
            View All Ebooks <ArrowRight size={16} />
          </a>
        </div>
        <div className="filters">
          {["All", "Mystery", "Self-Help", "Fiction", "Sci-Fi", "Fantasy", "Horror"].map((filter) => (
            <button
              key={filter}
              className={activeFilter === filter ? "filter-active" : ""}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {catalogBooks.filter((doc) => {
          const matchesQuery =
            doc.title.toLowerCase().includes(query.trim().toLowerCase()) ||
            (doc.author ?? "").toLowerCase().includes(query.trim().toLowerCase());
          const fmts = getDocFormats(doc);
          const matchesFormat =
            selectedFormat === "All Formats" ||
            fmts.includes(selectedFormat.toLowerCase() as EbookFormat);
          return matchesQuery && matchesFormat;
        }).length > 0 ? (
          <div className="movie-grid">
            {catalogBooks
              .filter((doc) => {
                const matchesQuery =
                  doc.title.toLowerCase().includes(query.trim().toLowerCase()) ||
                  (doc.author ?? "").toLowerCase().includes(query.trim().toLowerCase());
                const fmts = getDocFormats(doc);
                const matchesFormat =
                  selectedFormat === "All Formats" ||
                  fmts.includes(selectedFormat.toLowerCase() as EbookFormat);
                return matchesQuery && matchesFormat;
              })
              .map((doc) => (
                <article className="movie-card" key={doc.id}>
                  <div className="poster-wrap">
                    <div
                      className="poster-bg"
                      style={{
                        backgroundImage: `url("${doc.coverImageUrl ||
                          "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85"
                          }")`
                      }}
                    />
                    <div className="poster-top">
                      <span className="certificate">
                        {getDocFormats(doc).map((f) => f.toUpperCase()).join(" · ")}
                      </span>
                    </div>
                    <div className="poster-bottom">
                      <span className="rating">
                        <Star size={12} fill="currentColor" /> New
                      </span>
                    </div>
                  </div>
                  <div className="movie-info">
                    <div className="movie-title-row">
                      <h3 title={doc.title}>{doc.title}</h3>
                      <span>{(doc.fileType ?? "pdf").toUpperCase()}</span>
                    </div>
                    <p className="ebook-author-line">
                      {doc.author || "VK Publications"}
                    </p>
                    <EbookActionFooter
                      price={doc.price}
                      fileType={doc.fileType}
                      isOwned={purchasedIds.includes(doc.id)}
                      allowDownload={doc.allowDownload}
                      isDownloading={downloadingId === doc.id}
                      onRead={() => setReadingDoc(doc)}
                      onDownload={() => void handleDownloadBook(doc)}
                      onBuy={() => setDetailDoc(doc)}
                    />
                  </div>
                </article>
              ))}
          </div>
        ) : (
          <div className="empty-state">
            <Library size={30} />
            <h3>No ebooks found</h3>
            <p>Try another title, author, or choose a different genre.</p>
            <button
              onClick={() => {
                setQuery("");
                setActiveFilter("All");
                setSelectedFormat("All Formats");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="movies-section" aria-label="Coming soon">
        <div className="section-heading">
          <div>
            <span className="section-line" />
            <div>
              <h2>Coming Soon</h2>
              <p>Upcoming digital releases to pre-order or bookmark.</p>
            </div>
          </div>
        </div>
        <div className="coming-soon-grid">
          {upcomingEbooks.map((item) => (
            <article className="coming-card" key={item.id}>
              <div className="coming-thumb" style={{ backgroundImage: `url("${item.image}")` }} />
              <div className="coming-body">
                <span className="coming-tag">{item.release}</span>
                <h3>{item.title}</h3>
                <p>{item.genre}</p>
                <button
                  className="notify-btn"
                  onClick={() => showNotice(`We'll notify you when ${item.title} is available.`)}
                >
                  <Bell size={13} /> Notify Me
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="offer-banner" id="offers">
        <div className="offer-icon">
          <BookOpen size={30} />
        </div>
        <div className="offer-copy">
          <span>LIMITED TIME OFFER</span>
          <h2>
            Flat <b>50% OFF</b>
          </h2>
          <p>on your first ebook bundle</p>
        </div>
        <div className="offer-code">
          <small>USE CODE</small>
          <strong>READ50</strong>
          <button
            onClick={() => {
              navigator.clipboard?.writeText("READ50");
              showNotice("Promo code READ50 copied.");
            }}
          >
            Copy code
          </button>
        </div>
        <div className="offer-art">
          <span>
            Great books.
            <br />
            Anywhere you go.
          </span>
        </div>
      </section>

      <section className="benefits" id="experience">
        <div>
          <span className="benefit-icon">
            <Zap size={22} />
          </span>
          <p>
            <strong>Instant Download</strong>
            <small>Read immediately after checkout</small>
          </p>
        </div>
        <div>
          <span className="benefit-icon">
            <ShieldCheck size={22} />
          </span>
          <p>
            <strong>Secure Payments</strong>
            <small>Safe and trusted checkout</small>
          </p>
        </div>
        <div>
          <span className="benefit-icon">
            <Headphones size={22} />
          </span>
          <p>
            <strong>Always Here</strong>
            <small>Support when you need it</small>
          </p>
        </div>
        <div>
          <span className="benefit-icon">
            <Download size={22} />
          </span>
          <p>
            <strong>All Devices</strong>
            <small>EPUB, PDF &amp; Kindle ready</small>
          </p>
        </div>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark">
            <BookOpen size={22} />
          </span>
          <span className="brand-copy">
            <strong>
              VK<span>Publications</span>
            </strong>
            <small>Your Story. Your Moment.</small>
          </span>
        </a>
        <p>Made for readers. © {new Date().getFullYear()} VK Publications.</p>
        <div>
          <a href="#books">Ebooks</a>
          <a href="#offers">Offers</a>
          <a href="#experience">About</a>
        </div>
      </footer>

      {detailDoc && (
        <div
          className="modal-backdrop"
          onClick={() => setDetailDoc(null)}
          role="dialog"
          aria-modal="true"
          aria-label={detailDoc.title}
        >
          <div
            className="modal-card ebook-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setDetailDoc(null)} aria-label="Close">
              <X size={18} />
            </button>
            <div className="ebook-detail-grid">
              <div
                className="ebook-detail-cover"
                style={{
                  backgroundImage: `url("${detailDoc.coverImageUrl ||
                    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85"
                    }")`
                }}
              />
              <div className="ebook-detail-body">
                <span className="eyebrow" style={{ margin: 0 }}>
                  {detailDoc.genre || "Ebook"} · {(detailDoc.fileType ?? "pdf").toUpperCase()}
                </span>
                <h3 className="ebook-detail-title">
                  {detailDoc.title}
                </h3>
                <p className="ebook-detail-author">
                  Written by <strong>{detailDoc.author || "VK Publications"}</strong>
                </p>
                <p className="ebook-detail-description">
                  {detailDoc.description || "A curated digital publication from VK Publications."}
                </p>
                <div className="ebook-detail-meta">
                  <span>
                    Price: <strong>₹{detailDoc.price ?? 0}</strong>
                  </span>
                  <span>
                    Format: <strong>{(detailDoc.fileType ?? "pdf").toUpperCase()}</strong>
                  </span>
                </div>
                <div className="ebook-detail-actions">
                  {(detailDoc.price ?? 0) === 0 || purchasedIds.includes(detailDoc.id) ? (
                    <button
                      type="button"
                      className="ebook-detail-btn-primary"
                      onClick={() => {
                        const target = detailDoc;
                        setDetailDoc(null);
                        setReadingDoc(target);
                      }}
                    >
                      Read Now
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="ebook-detail-btn-buy"
                      onClick={() => {
                        const target = detailDoc;
                        setDetailDoc(null);
                        void handleBuyBook(target);
                      }}
                    >
                      Buy Now · ₹{detailDoc.price ?? 0}
                    </button>
                  )}
                  {canDownload(detailDoc) && (
                    <button
                      type="button"
                      disabled={downloadingId === detailDoc.id}
                      className="ebook-detail-btn-download"
                      onClick={() => void handleDownloadBook(detailDoc)}
                    >
                      <Download size={16} />
                      {downloadingId === detailDoc.id
                        ? "Downloading..."
                        : `Download ${(detailDoc.fileType ?? "pdf").toUpperCase()}`}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {readingDoc && (
        <div
          className="modal-backdrop reader-backdrop"
          onClick={() => setReadingDoc(null)}
          role="dialog"
          aria-modal="true"
          aria-label={readingDoc.title}
        >
          <div
            className="modal-card reader-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="reader-modal-header">
              <strong className="reader-modal-title" title={readingDoc.title}>
                {readingDoc.title}
              </strong>
              <div className="reader-modal-actions">
                {canDownload(readingDoc) && (
                  <button
                    type="button"
                    disabled={downloadingId === readingDoc.id}
                    onClick={() => void handleDownloadBook(readingDoc)}
                    className="reader-download-btn"
                  >
                    <Download size={14} />
                    <span>
                      {downloadingId === readingDoc.id
                        ? "Downloading..."
                        : `Download ${(readingDoc.fileType ?? "pdf").toUpperCase()}`}
                    </span>
                  </button>
                )}
                <button className="modal-close reader-close-btn" onClick={() => setReadingDoc(null)} aria-label="Close reader">
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="reader-modal-body">
              {readingFormat === "epub" ? (
                <EpubViewer
                  streamUrl={mediaService.getFormatViewUrl(readingDoc.id, "epub")}
                  title={readingDoc.title}
                />
              ) : (
                <PdfViewer
                  streamUrl={mediaService.getFormatViewUrl(readingDoc.id, "pdf")}
                  title={readingDoc.title}
                />
              )}
            </div>
          </div>
        </div>
      )}

      <FormatSelectorModal
        book={formatSelectorDoc}
        progress={formatSelectorDoc ? readingProgress[formatSelectorDoc.id] : undefined}
        canDownloadFormat={canDownloadFormat}
        onSelectFormat={(book, format) => startReading(book, format)}
        onDownloadFormat={(book, format) => void handleDownloadBook(book, format)}
        onClose={() => setFormatSelectorDoc(null)}
      />

      {selectedBook && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedBook(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedBook.title}
        >
          <div className="movie-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedBook(null)} aria-label="Close">
              <X size={20} />
            </button>
            <div className="modal-poster" style={{ backgroundImage: `url("${selectedBook.image}")` }} />
            <div className="modal-content">
              <span className="eyebrow">
                <span className="live-dot" /> INSTANT EBOOK
              </span>
              <h2>{selectedBook.title}</h2>
              <div className="hero-meta">
                <span>{selectedBook.author}</span>
                <i />
                <span>{selectedBook.pages}</span>
                <i />
                <span>{selectedBook.format}</span>
              </div>
              <p>{selectedBook.description}</p>
              <div className="modal-details">
                <span>
                  <BookText size={15} /> Formats: {selectedBook.format}
                </span>
                <span>
                  <ShoppingBag size={15} /> Price: {selectedBook.price}
                </span>
              </div>
              <button
                className="primary-button full-button"
                onClick={() => {
                  setSelectedBook(null);
                  showNotice("Checkout and instant ebook download will be connected in the next stage.");
                }}
              >
                Proceed to Checkout · {selectedBook.price} <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={17} /> {notice}
        </div>
      )}
    </main>
  );
}
