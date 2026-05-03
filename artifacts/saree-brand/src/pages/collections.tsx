import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { SiInstagram, SiPinterest, SiWhatsapp } from "react-icons/si";
import { getAllSarees, type UISaree } from "@/services/api";
import { SAREES, CATEGORIES, type FilterCategory } from "@/data/sarees";
import { useWishlist } from "@/contexts/WishlistContext";

const G = {
  bg: "#FAF7F2", gold: "#B8973E", paleGold: "#D4AF72",
  charcoal: "#2C2A26", muted: "#7A7060",
  border: "rgba(184,151,62,0.18)",
};

const STATIC_SAREES: UISaree[] = SAREES.map((s) => ({
  id: String(s.id), name: s.name, price: s.price, priceNum: s.priceNum,
  fabric: s.fabric, img: s.img, images: s.images, category: s.category,
  size: s.size, description: s.description, occasion: s.occasion ?? "",
  color: "", stock: 1,
  origin: s.origin, weaveTime: s.weaveTime, care: s.care, tags: s.tags,
}));

const STATIC_FABRICS = Array.from(new Set(SAREES.map((s) => s.fabric))).sort();
const MAX_PRICE = 100000;

function CollectionsNav({ scrolled }: { scrolled: boolean }) {
  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${scrolled ? "bg-[#FAF7F2] shadow-sm py-4" : "bg-[#FAF7F2]/95 py-5"}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <div className="container mx-auto px-6 md:px-12 flex items-center justify-between">
        <div className="hidden md:flex gap-8 text-xs uppercase tracking-[0.2em] font-sans text-[#7A7060]">
          <Link href="/collections" className="text-[#B8973E] font-medium" data-testid="nav-collections">Collections</Link>
          <a href="/#story" className="hover:text-[#B8973E] transition-colors">Story</a>
        </div>
        <Link href="/" className="font-serif text-2xl md:text-3xl tracking-[0.25em] text-[#2C2A26] hover:text-[#B8973E] transition-colors duration-300" data-testid="nav-brand">
          ANANYA
        </Link>
        <div className="hidden md:flex items-center gap-8 text-xs uppercase tracking-[0.2em] font-sans text-[#7A7060]">
          <a href="/#craftsmanship" className="hover:text-[#B8973E] transition-colors">Craftsmanship</a>
          <Link href="/wishlist" className="hover:text-[#B8973E] transition-colors flex items-center gap-1">
            <WishlistNavIcon />
          </Link>
        </div>
        <div className="md:hidden">
          <Link href="/" className="text-[#7A7060] text-xs uppercase tracking-widest font-sans">← Home</Link>
        </div>
      </div>
    </motion.nav>
  );
}

function WishlistNavIcon() {
  const { count } = useWishlist();
  return (
    <span className="relative flex items-center gap-1">
      <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
      </svg>
      Wishlist
      {count > 0 && (
        <span className="ml-0.5 w-4 h-4 rounded-full flex items-center justify-center font-sans text-[9px] text-white" style={{ background: G.gold }}>
          {count}
        </span>
      )}
    </span>
  );
}

function SareeCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] bg-[#EDE8DF] rounded" />
    </div>
  );
}

function HeartButton({ saree }: { saree: UISaree }) {
  const { toggle, has } = useWishlist();
  const saved = has(saree.id);

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle({ id: saree.id, name: saree.name, price: saree.price, img: saree.img, fabric: saree.fabric, category: saree.category });
      }}
      className="absolute top-3 right-3 z-20 w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
      style={{ background: "rgba(250,247,242,0.88)", backdropFilter: "blur(4px)" }}
      title={saved ? "Remove from wishlist" : "Save to wishlist"}
      data-testid={`btn-wishlist-${saree.id}`}
    >
      <svg width="14" height="14" viewBox="0 0 20 20" fill={saved ? G.gold : "none"} stroke={saved ? G.gold : G.muted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
      </svg>
    </button>
  );
}

function SareeCard({ saree, index }: { saree: UISaree; index: number }) {
  const aspectClass = saree.size === "tall" ? "aspect-[3/4]" : saree.size === "wide" ? "aspect-[4/3]" : "aspect-square";
  return (
    <Link href={`/saree/${saree.id}`} data-testid={`saree-card-${saree.id}`}>
      <motion.div
        className="group relative cursor-pointer overflow-hidden"
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ duration: 0.55, delay: index * 0.06, ease: "easeOut" }}
      >
        <HeartButton saree={saree} />
        <div className={`${aspectClass} overflow-hidden relative`}>
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#1C1A16]/60 via-[#1C1A16]/05 to-transparent" />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#1C1A16]/80 via-[#1C1A16]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <motion.img
            src={saree.img}
            alt={saree.name}
            className="w-full h-full object-cover"
            whileHover={{ scale: 1.07 }}
            transition={{ duration: 0.75, ease: [0.25, 0.46, 0.45, 0.94] }}
          />
          <div className="absolute bottom-0 left-0 right-0 z-20 p-5 md:p-6 translate-y-1 group-hover:translate-y-0 transition-transform duration-500 ease-out">
            <span className="block text-[#D4AF72] uppercase tracking-[0.2em] text-[10px] md:text-xs font-sans mb-1.5">
              {saree.category} · {saree.fabric}
            </span>
            <h3 className="font-serif text-white text-lg md:text-xl font-light leading-tight mb-2">{saree.name}</h3>
            <div className="flex items-center justify-between">
              <span className="text-white/75 font-sans text-sm">{saree.price}</span>
              <span className="text-[#D4AF72] uppercase tracking-widest text-[10px] font-sans opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                View details →
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="font-sans text-sm text-[#7A7060] max-w-sm leading-relaxed">{message}</p>
      <button
        onClick={onRetry}
        className="px-6 py-2.5 text-xs uppercase tracking-widest font-sans border border-[#B8973E] text-[#B8973E] hover:bg-[#B8973E] hover:text-white transition-all duration-300"
      >
        Try again
      </button>
    </div>
  );
}

const OCCASIONS = ["All", "Wedding", "Festival", "Daily Wear", "Party", "Formal", "Casual"];
const SORT_OPTS = [
  { value: "newest",     label: "Newest First" },
  { value: "price-asc",  label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "oldest",     label: "Oldest First" },
] as const;

export default function CollectionsPage() {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [activeFabric, setActiveFabric] = useState("All");
  const [activeColor,    setActiveColor]    = useState("All");
  const [activeOccasion, setActiveOccasion] = useState("All");
  const [activeSort,     setActiveSort]     = useState<"newest" | "price-asc" | "price-desc" | "oldest">("newest");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, MAX_PRICE]);
  const [showFilters, setShowFilters] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [sarees, setSarees] = useState<UISaree[]>(STATIC_SAREES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromApi, setFromApi] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const fetchSarees = useCallback(() => {
    setLoading(true);
    setError(null);
    getAllSarees({
      limit:    200,
      q:        searchQuery || undefined,
      sort:     activeSort,
      color:    activeColor    !== "All" ? activeColor    : undefined,
      occasion: activeOccasion !== "All" ? activeOccasion : undefined,
    })
      .then(({ sarees: data }) => {
        if (data.length > 0) { setSarees(data); setFromApi(true); }
      })
      .catch((err: Error) => {
        setError(`Couldn't reach the server — showing catalogue data. (${err.message})`);
      })
      .finally(() => setLoading(false));
  }, [searchQuery, activeSort, activeColor, activeOccasion]);

  useEffect(() => { fetchSarees(); }, [fetchSarees]);

  function handleSearchInput(val: string) {
    setSearchInput(val);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setSearchQuery(val), 400);
  }

  const fabrics = fromApi
    ? (["All", ...Array.from(new Set(sarees.map((s) => s.fabric))).sort()] as string[])
    : ["All", ...STATIC_FABRICS];

  const colors = fromApi
    ? (["All", ...Array.from(new Set(sarees.map((s) => s.color).filter(Boolean))).sort()] as string[])
    : ["All", "Red", "Blue", "Green", "Gold", "White", "Pink", "Purple", "Black"];

  const categories: FilterCategory[] = fromApi
    ? (["All", ...Array.from(new Set(sarees.map((s) => s.category)))] as FilterCategory[])
    : [...CATEGORIES];

  const filtered = sarees.filter((s) => {
    if (activeCategory !== "All" && s.category !== activeCategory) return false;
    if (activeFabric   !== "All" && s.fabric   !== activeFabric)   return false;
    if (s.priceNum < priceRange[0] || s.priceNum > priceRange[1])  return false;
    if (!fromApi && searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!s.name.toLowerCase().includes(q) && !s.fabric.toLowerCase().includes(q) && !s.category.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const hasActiveFilters = activeCategory !== "All" || activeFabric !== "All" || activeColor !== "All" || activeOccasion !== "All" || priceRange[0] > 0 || priceRange[1] < MAX_PRICE || searchQuery;

  function clearAllFilters() {
    setActiveCategory("All");
    setActiveFabric("All");
    setActiveColor("All");
    setActiveOccasion("All");
    setPriceRange([0, MAX_PRICE]);
    setSearchQuery("");
    setSearchInput("");
    setActiveSort("newest");
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2C2A26] font-sans">
      <CollectionsNav scrolled={scrolled} />

      <div className="pt-28 pb-6 px-6 md:px-12">
        <div className="container mx-auto max-w-7xl">

          {/* heading */}
          <motion.div className="flex flex-col items-center text-center mb-10 md:mb-12" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="text-[#B8973E] uppercase tracking-[0.35em] text-xs font-sans mb-4">The Ananya Edit</span>
            <h1 className="font-serif text-4xl md:text-6xl text-[#2C2A26] font-light tracking-wide mb-5">Collections</h1>
            <div className="w-16 h-[1px] bg-[#B8973E]" />
            <p className="mt-6 text-[#7A7060] font-sans text-sm max-w-md leading-relaxed">
              Each piece is woven by hand, carrying the heritage of Indian textile traditions.
            </p>
          </motion.div>

          {/* search bar */}
          <motion.div className="flex justify-center mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15, duration: 0.6 }}>
            <div className="relative w-full max-w-md">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#7A7060" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="7" cy="7" r="5"/><path d="M11 11l3 3"/>
              </svg>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="Search sarees by name, fabric, or category…"
                className="w-full pl-10 pr-10 py-3 font-sans text-sm bg-white border border-[#D4AF72]/30 text-[#2C2A26] placeholder-[#7A7060]/60 outline-none focus:border-[#B8973E] transition-colors"
                style={{ borderRadius: 0 }}
                data-testid="search-input"
              />
              {searchInput && (
                <button
                  onClick={() => { setSearchInput(""); setSearchQuery(""); }}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7A7060] hover:text-[#2C2A26] transition-colors"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="M1 1l10 10M11 1L1 11"/>
                  </svg>
                </button>
              )}
            </div>
          </motion.div>

          {/* error banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                className="flex items-start gap-3 px-4 py-3 mb-6 rounded-lg border border-[#B8973E]/30 bg-[#FBF7EC] max-w-xl mx-auto"
                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              >
                <svg className="mt-0.5 shrink-0" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#B8973E" strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="7"/><path d="M8 5v3M8 10h.01"/></svg>
                <p className="font-sans text-xs text-[#7A7060] leading-relaxed">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* filter toolbar */}
          <motion.div className="mb-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.2 }}>
            {/* category pills */}
            <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat as FilterCategory)}
                  className={`px-5 py-2 text-xs uppercase tracking-[0.2em] font-sans transition-all duration-300 border ${
                    activeCategory === cat
                      ? "border-[#B8973E] bg-[#B8973E] text-white"
                      : "border-[#D4AF72]/40 text-[#7A7060] hover:border-[#B8973E] hover:text-[#B8973E]"
                  }`}
                  data-testid={`filter-${cat.toLowerCase()}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* sort + advanced filter row */}
            <div className="flex items-center justify-between gap-4">
              {/* sort dropdown */}
              <div className="flex items-center gap-2">
                <span className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: G.muted }}>Sort</span>
                <select
                  value={activeSort}
                  onChange={(e) => setActiveSort(e.target.value as typeof activeSort)}
                  className="font-sans text-xs border px-2 py-1.5 outline-none bg-white transition-colors cursor-pointer"
                  style={{ borderColor: "rgba(184,151,62,0.25)", color: G.charcoal }}
                  data-testid="sort-select"
                >
                  {SORT_OPTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] transition-colors"
                style={{ color: showFilters ? G.gold : G.muted }}
                data-testid="btn-advanced-filters"
              >
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M1 3h12M3 7h8M5 11h4"/>
                </svg>
                Filters
                {hasActiveFilters && (
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: G.gold }} />
                )}
              </button>
            </div>

            {/* advanced filters panel */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  className="mt-5 p-5 md:p-6 border border-[#D4AF72]/30 bg-white max-w-2xl mx-auto"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* fabric filter */}
                    <div>
                      <p className="font-sans text-[10px] uppercase tracking-[0.22em] mb-3" style={{ color: G.gold }}>Fabric</p>
                      <div className="flex flex-wrap gap-2">
                        {fabrics.map((fab) => (
                          <button
                            key={fab}
                            onClick={() => setActiveFabric(fab)}
                            className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] font-sans transition-all duration-200 border ${
                              activeFabric === fab
                                ? "border-[#B8973E] bg-[#B8973E] text-white"
                                : "border-[#D4AF72]/30 text-[#7A7060] hover:border-[#B8973E] hover:text-[#B8973E]"
                            }`}
                            data-testid={`fabric-${fab.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            {fab}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* color filter */}
                    <div>
                      <p className="font-sans text-[10px] uppercase tracking-[0.22em] mb-3" style={{ color: G.gold }}>Color</p>
                      <div className="flex flex-wrap gap-2">
                        {colors.map((c) => (
                          <button
                            key={c}
                            onClick={() => setActiveColor(c)}
                            className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] font-sans transition-all duration-200 border ${
                              activeColor === c
                                ? "border-[#B8973E] bg-[#B8973E] text-white"
                                : "border-[#D4AF72]/30 text-[#7A7060] hover:border-[#B8973E] hover:text-[#B8973E]"
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* occasion filter */}
                    <div className="md:col-span-2">
                      <p className="font-sans text-[10px] uppercase tracking-[0.22em] mb-3" style={{ color: G.gold }}>Occasion</p>
                      <div className="flex flex-wrap gap-2">
                        {OCCASIONS.map((occ) => (
                          <button
                            key={occ}
                            onClick={() => setActiveOccasion(occ)}
                            className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] font-sans transition-all duration-200 border ${
                              activeOccasion === occ
                                ? "border-[#B8973E] bg-[#B8973E] text-white"
                                : "border-[#D4AF72]/30 text-[#7A7060] hover:border-[#B8973E] hover:text-[#B8973E]"
                            }`}
                          >
                            {occ}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* price range */}
                    <div>
                      <p className="font-sans text-[10px] uppercase tracking-[0.22em] mb-3" style={{ color: G.gold }}>
                        Price Range
                        <span className="ml-2 normal-case tracking-normal" style={{ color: G.muted }}>
                          ₹{priceRange[0].toLocaleString("en-IN")} – {priceRange[1] >= MAX_PRICE ? "₹1,00,000+" : `₹${priceRange[1].toLocaleString("en-IN")}`}
                        </span>
                      </p>
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                          <span className="font-sans text-[10px]" style={{ color: G.muted }}>₹0</span>
                          <input
                            type="range"
                            min={0}
                            max={MAX_PRICE}
                            step={1000}
                            value={priceRange[1]}
                            onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                            className="flex-1 accent-[#B8973E]"
                            data-testid="price-max-slider"
                          />
                          <span className="font-sans text-[10px]" style={{ color: G.muted }}>₹1L+</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-sans text-[10px]" style={{ color: G.muted }}>Min</span>
                          <input
                            type="range"
                            min={0}
                            max={MAX_PRICE}
                            step={1000}
                            value={priceRange[0]}
                            onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                            className="flex-1 accent-[#B8973E]"
                            data-testid="price-min-slider"
                          />
                          <span className="font-sans text-[10px]" style={{ color: G.muted }}>Max</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {hasActiveFilters && (
                    <div className="mt-5 pt-4 border-t border-[#D4AF72]/20 flex justify-end">
                      <button
                        onClick={clearAllFilters}
                        className="font-sans text-xs uppercase tracking-widest transition-opacity hover:opacity-60"
                        style={{ color: G.muted }}
                        data-testid="btn-clear-filters"
                      >
                        Clear All Filters
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* grid */}
          {loading ? (
            <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 md:gap-5 space-y-4 md:space-y-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="break-inside-avoid"><SareeCardSkeleton /></div>
              ))}
            </div>
          ) : error && sarees.length === 0 ? (
            <ErrorBanner message={error} onRetry={fetchSarees} />
          ) : filtered.length === 0 ? (
            <motion.div className="flex flex-col items-center gap-4 py-20 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <p className="font-serif text-xl font-light" style={{ color: G.muted }}>No sarees match your filters</p>
              <button onClick={clearAllFilters} className="font-sans text-xs uppercase tracking-widest border border-[#B8973E] text-[#B8973E] px-5 py-2.5 hover:bg-[#B8973E] hover:text-white transition-all duration-300">
                Clear Filters
              </button>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeCategory}-${activeFabric}-${activeColor}-${activeOccasion}-${activeSort}-${priceRange[0]}-${priceRange[1]}-${searchQuery}`}
                className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 md:gap-5 space-y-4 md:space-y-5"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {filtered.map((saree, i) => (
                  <div key={saree.id} className="break-inside-avoid">
                    <SareeCard saree={saree} index={i} />
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          )}

          {/* count */}
          {!loading && (
            <motion.p
              className="text-center font-sans text-xs uppercase tracking-widest mt-10 text-[#7A7060]"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }}
            >
              {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
              {activeCategory !== "All" ? ` in ${activeCategory}` : " in collection"}
              {fromApi && <span className="ml-2 text-[#B8973E]">· live</span>}
            </motion.p>
          )}

          {/* WhatsApp CTA */}
          <motion.div
            className="flex flex-col items-center mt-16 md:mt-24 py-16 border-t border-[#D4AF72]/20"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
          >
            <h2 className="font-serif text-2xl md:text-4xl font-light text-[#2C2A26] mb-3 text-center">Your dream saree, just a message away.</h2>
            <p className="text-[#7A7060] font-sans text-sm mb-8 text-center max-w-md leading-relaxed">
              Custom orders, personal styling consultations, and exclusive pieces — speak with our experts directly.
            </p>
            <a
              href="https://wa.me/919876543210?text=Hi%2C%20I%27d%20like%20to%20enquire%20about%20your%20saree%20collection."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-[#25D366] text-white px-8 py-3.5 font-sans uppercase tracking-widest text-xs hover:bg-[#1EBE5A] transition-all duration-300 hover:scale-105 transform rounded-full"
              data-testid="btn-whatsapp-collections"
            >
              <SiWhatsapp className="text-base" />
              Chat on WhatsApp
            </a>
          </motion.div>
        </div>
      </div>

      {/* footer */}
      <footer className="bg-[#FAF7F2] py-12 px-6 border-t border-[#D4AF72]/20 flex flex-col items-center text-center">
        <div className="w-10 h-[1px] bg-[#B8973E] mb-8" />
        <Link href="/" className="font-serif text-2xl tracking-[0.3em] text-[#2C2A26] hover:text-[#B8973E] transition-colors mb-6" data-testid="footer-brand">ANANYA</Link>
        <div className="flex flex-wrap justify-center gap-6 mb-6 font-sans uppercase tracking-widest text-[10px] text-[#7A7060]">
          <Link href="/collections" className="hover:text-[#B8973E] transition-colors">Collections</Link>
          <Link href="/wishlist" className="hover:text-[#B8973E] transition-colors">Wishlist</Link>
          <a href="/#story" className="hover:text-[#B8973E] transition-colors">Story</a>
          <a href="/#contact" className="hover:text-[#B8973E] transition-colors">Contact</a>
        </div>
        <div className="flex gap-5 mb-6 text-[#7A7060]">
          <a href="https://www.instagram.com/ananyasarees" target="_blank" rel="noopener noreferrer" className="hover:text-[#B8973E] transition-colors"><SiInstagram /></a>
          <a href="https://www.pinterest.com/ananyasarees" target="_blank" rel="noopener noreferrer" className="hover:text-[#B8973E] transition-colors"><SiPinterest /></a>
        </div>
        <p className="font-sans text-[10px] text-[#7A7060] tracking-widest">&copy; {new Date().getFullYear()} Ananya. All rights reserved.</p>
      </footer>
    </div>
  );
}
