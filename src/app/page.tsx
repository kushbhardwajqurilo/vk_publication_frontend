"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { EpubViewer } from "@/components/EpubViewer";
import { authService, CurrentUser } from "@/services/authService";
import { mediaService, ProtectedDocument } from "@/services/mediaService";
import {
  ArrowRight, Bell, BookOpen, BookText, Check, ChevronDown,
  Download, Flame, Headphones, Heart, Library, Menu,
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
  const [detailDoc, setDetailDoc] = useState<ProtectedDocument | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");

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
        setNotice(`"${doc.title}" purchased! Starting download...`);
        window.open(mediaService.getDownloadUrl(doc.id), "_blank");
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
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedBook]);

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
          <a className="nav-active" href="#">Home</a>
          <a href="#books">Ebooks</a>
          <a href="#experience">Benefits</a>
          <a href="#offers">Offers</a>
          <a
            href="#library"
            onClick={(e) => {
              e.preventDefault();
              showNotice("Your purchased ebooks will appear here after you sign in.");
            }}
          >
            My Library
          </a>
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
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span style={{ fontSize: "0.875rem", fontWeight: 500, color: "#f4f4f5" }}>
                Hi, {currentUser.fullName}
              </span>
              <button
                type="button"
                className="login-button"
                onClick={async () => {
                  await authService.logout();
                  setCurrentUser(null);
                  setPurchasedIds([]);
                }}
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
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <section className="hero">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="eyebrow">
            <span className="live-dot" /> BESTSELLER
          </span>
          <p className="hero-kicker">THIS WEEK&apos;S FEATURED EBOOK</p>
          <h1>
            THE SILENT<span> ARCHIVE</span>
          </h1>
          <div className="hero-meta">
            <span>Mystery</span>
            <i />
            <span>Thriller</span>
            <i />
            <span>EPUB &amp; PDF</span>
            <i />
            <span>
              <BookText size={14} /> 340 pages
            </span>
          </div>
          <p className="hero-description">
            An archivist uncovers a forgotten manuscript that rewrites the history of a quiet coastal city.
          </p>
          <div className="hero-buttons">
            <button className="primary-button" onClick={() => setSelectedBook(ebooks[0])}>
              <ShoppingBag size={17} /> Buy Ebook · ₹249 <ArrowRight size={17} />
            </button>
            <button
              className="outline-button"
              onClick={() => showNotice("Free sample chapter reader coming soon.")}
            >
              <BookOpen size={16} /> Read Sample
            </button>
          </div>
          <div className="hero-dots">
            <span className="dot-active" />
            <span />
            <span />
            <span />
          </div>
        </div>
        <div className="hero-showcase">
          <div
            className="hero-showcase-cover"
            style={{ backgroundImage: `url("${ebooks[0].image}")` }}
          />
          <div className="hero-showcase-meta">
            <span>{ebooks[0].format}</span>
            <span>{ebooks[0].price}</span>
          </div>
        </div>
        <div className="hero-caption">
          <Sparkles size={15} /> INSTANT DIGITAL DELIVERY
        </div>
      </section>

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
          const matchesQuery = doc.title.toLowerCase().includes(query.trim().toLowerCase());
          const fmt = (doc.fileType ?? "pdf").toUpperCase();
          const matchesFormat = selectedFormat === "All Formats" || fmt === selectedFormat.toUpperCase();
          return matchesQuery && matchesFormat;
        }).length > 0 ? (
          <div className="movie-grid">
            {catalogBooks
              .filter((doc) => {
                const matchesQuery = doc.title.toLowerCase().includes(query.trim().toLowerCase());
                const fmt = (doc.fileType ?? "pdf").toUpperCase();
                const matchesFormat = selectedFormat === "All Formats" || fmt === selectedFormat.toUpperCase();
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
                      <span className="certificate">{(doc.fileType ?? "pdf").toUpperCase()}</span>
                    </div>
                    <div className="poster-bottom">
                      <span className="rating">
                        <Star size={12} fill="currentColor" /> New
                      </span>
                    </div>
                  </div>
                  <div className="movie-info">
                    <div className="movie-title-row">
                      <h3>{doc.title}</h3>
                      <span>{(doc.fileType ?? "pdf").toUpperCase()}</span>
                    </div>
                    <p>
                      VK Publications ·{" "}
                      {(doc.price ?? 0) === 0
                        ? "Free"
                        : purchasedIds.includes(doc.id)
                          ? "Owned"
                          : "Paid"}
                    </p>
                    <div className="movie-card-footer">
                      <span>{(doc.price ?? 0) === 0 ? "Free" : `₹${doc.price}`}</span>
                      {(doc.price ?? 0) === 0 || purchasedIds.includes(doc.id) ? (
                        <button type="button" onClick={() => setReadingDoc(doc)}>
                          Read Now
                        </button>
                      ) : (
                        <button type="button" onClick={() => setDetailDoc(doc)}>
                          Buy Now
                        </button>
                      )}
                    </div>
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
        <div className="modal-backdrop" onClick={() => setDetailDoc(null)}>
          <div
            className="modal-card"
            style={{
              maxWidth: "740px",
              width: "92%",
              padding: "1.75rem",
              borderRadius: "18px",
              background: "#121216",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.65)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setDetailDoc(null)} aria-label="Close">
              <X size={18} />
            </button>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "220px 1fr",
                gap: "1.75rem",
                alignItems: "start"
              }}
            >
              <div
                style={{
                  width: "100%",
                  aspectRatio: "2 / 3",
                  borderRadius: "12px",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  border: "1px solid rgba(255,255,255,0.12)",
                  backgroundImage: `url("${detailDoc.coverImageUrl ||
                    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85"
                    }")`
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <span className="eyebrow" style={{ margin: 0 }}>
                  {detailDoc.genre || "Ebook"} · {(detailDoc.fileType ?? "pdf").toUpperCase()}
                </span>
                <h3 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0, lineHeight: 1.25 }}>
                  {detailDoc.title}
                </h3>
                <p style={{ fontSize: "0.9rem", color: "#a1a1aa", margin: 0 }}>
                  Written by <strong style={{ color: "#f4f4f5" }}>{detailDoc.author || "VK Publications"}</strong>
                </p>
                <p style={{ fontSize: "0.92rem", color: "#d4d4d8", lineHeight: 1.6, margin: "0.25rem 0" }}>
                  {detailDoc.description || "A curated digital publication from VK Publications."}
                </p>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
                  <span style={{ padding: "0.35rem 0.75rem", borderRadius: "8px", background: "rgba(255,255,255,0.06)", fontSize: "0.82rem" }}>
                    Price: <strong>₹{detailDoc.price ?? 0}</strong>
                  </span>
                  <span style={{ padding: "0.35rem 0.75rem", borderRadius: "8px", background: "rgba(255,255,255,0.06)", fontSize: "0.82rem" }}>
                    Format: <strong>{(detailDoc.fileType ?? "pdf").toUpperCase()}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  style={{
                    marginTop: "0.75rem",
                    width: "100%",
                    padding: "0.85rem 1.25rem",
                    borderRadius: "10px",
                    backgroundColor: "#dc2626",
                    color: "#ffffff",
                    border: "none",
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                  onClick={() => {
                    const target = detailDoc;
                    setDetailDoc(null);
                    void handleBuyBook(target);
                  }}
                >
                  Buy Now · ₹{detailDoc.price ?? 0}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {readingDoc && (
        <div className="modal-backdrop" onClick={() => setReadingDoc(null)}>
          <div
            className="modal-card"
            style={{ maxWidth: "900px", width: "95%", height: "85vh", display: "flex", flexDirection: "column" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "0.75rem", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
              <strong>{readingDoc.title}</strong>
              <button className="modal-close" onClick={() => setReadingDoc(null)} aria-label="Close reader">
                <X size={18} />
              </button>
            </div>
            <div style={{ flex: 1, marginTop: "0.75rem", minHeight: 0 }}>
              {readingDoc.fileType === "epub" ? (
                <EpubViewer
                  streamUrl={mediaService.getViewUrl(readingDoc.id)}
                  title={readingDoc.title}
                />
              ) : (
                <iframe
                  src={`${mediaService.getViewUrl(readingDoc.id)}#toolbar=0&navpanes=0`}
                  style={{ width: "100%", height: "100%", border: 0, borderRadius: "8px" }}
                  title={readingDoc.title}
                />
              )}
            </div>
          </div>
        </div>
      )}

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
