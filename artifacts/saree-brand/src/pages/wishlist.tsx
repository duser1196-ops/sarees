import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { SiInstagram, SiPinterest } from "react-icons/si";
import { useWishlist } from "@/contexts/WishlistContext";
import { generateWhatsAppLink } from "@/utils/whatsapp";

const G = {
  bg: "#FAF7F2", cream: "#F3EDE3", gold: "#B8973E", paleGold: "#D4AF72",
  charcoal: "#2C2A26", muted: "#7A7060", dark: "#1C1A16",
  border: "rgba(184,151,62,0.18)",
};

function HeartFilledIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill={G.gold} stroke={G.gold} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
    </svg>
  );
}

export default function WishlistPage() {
  const { items, remove, clear } = useWishlist();

  return (
    <div className="min-h-screen font-sans" style={{ background: G.bg, color: G.charcoal }}>
      {/* nav */}
      <nav
        className="fixed top-0 left-0 right-0 z-50"
        style={{ background: G.bg, borderBottom: `1px solid ${G.border}`, paddingBlock: "1rem" }}
      >
        <div className="container mx-auto px-5 md:px-10 flex items-center justify-between">
          <Link href="/collections" className="text-[11px] uppercase tracking-[0.22em] font-sans flex items-center gap-1.5 hover:opacity-60 transition-opacity" style={{ color: G.muted }}>
            <svg width="14" height="10" viewBox="0 0 14 10" fill="none"><path d="M5 1L1 5L5 9M1 5H13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Collections
          </Link>
          <Link href="/" className="font-serif text-2xl tracking-[0.28em] hover:opacity-60 transition-opacity" style={{ color: G.charcoal }}>
            ANANYA
          </Link>
          <div className="w-24" />
        </div>
      </nav>

      <div className="pt-24 pb-20 px-5 md:px-10">
        <div className="container mx-auto max-w-5xl">

          {/* heading */}
          <motion.div
            className="flex flex-col items-center text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="text-[11px] uppercase tracking-[0.35em] font-sans mb-4" style={{ color: G.gold }}>Your Curation</span>
            <h1 className="font-serif text-4xl md:text-5xl font-light tracking-wide mb-4" style={{ color: G.charcoal }}>
              Wishlist
            </h1>
            <div className="w-12 h-px mb-5" style={{ background: G.gold }} />
            {items.length > 0 ? (
              <p className="font-sans text-sm" style={{ color: G.muted }}>
                {items.length} {items.length === 1 ? "piece" : "pieces"} saved
              </p>
            ) : (
              <p className="font-sans text-sm" style={{ color: G.muted }}>Your wishlist is empty</p>
            )}
          </motion.div>

          {/* empty state */}
          <AnimatePresence>
            {items.length === 0 && (
              <motion.div
                className="flex flex-col items-center gap-6 py-20"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: `${G.gold}18` }}>
                  <svg width="28" height="28" viewBox="0 0 20 20" fill="none" stroke={G.gold} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                  </svg>
                </div>
                <p className="font-serif text-xl font-light" style={{ color: G.muted }}>No pieces saved yet</p>
                <Link
                  href="/collections"
                  className="px-7 py-3 font-sans text-xs uppercase tracking-[0.22em] border transition-all duration-300 hover:bg-[#2C2A26] hover:text-white hover:border-[#2C2A26]"
                  style={{ borderColor: G.charcoal, color: G.charcoal }}
                >
                  Explore Collections
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* grid */}
          {items.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-10">
                <AnimatePresence>
                  {items.map((item, i) => {
                    const whatsappHref = generateWhatsAppLink({ name: item.name });
                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.4, delay: i * 0.05 }}
                        className="group relative flex flex-col"
                      >
                        {/* remove button */}
                        <button
                          onClick={() => remove(item.id)}
                          className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200"
                          style={{ background: "rgba(250,247,242,0.92)", backdropFilter: "blur(4px)" }}
                          title="Remove from wishlist"
                        >
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={G.muted} strokeWidth="1.5" strokeLinecap="round">
                            <path d="M1 1l10 10M11 1L1 11" />
                          </svg>
                        </button>

                        {/* saved badge */}
                        <div className="absolute top-3 left-3 z-10">
                          <span className="flex items-center gap-1 px-2 py-1 rounded-full font-sans text-[10px] uppercase tracking-widest" style={{ background: "rgba(250,247,242,0.92)", color: G.gold, backdropFilter: "blur(4px)" }}>
                            <HeartFilledIcon />
                            Saved
                          </span>
                        </div>

                        {/* image */}
                        <Link href={`/saree/${item.id}`} className="block overflow-hidden" style={{ aspectRatio: "3/4", background: G.cream }}>
                          <motion.img
                            src={item.img}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            whileHover={{ scale: 1.05 }}
                            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
                          />
                        </Link>

                        {/* info */}
                        <div className="pt-4 flex flex-col gap-2 flex-1">
                          <span className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: G.gold }}>
                            {item.category} · {item.fabric}
                          </span>
                          <Link href={`/saree/${item.id}`} className="font-serif text-lg font-light leading-snug hover:opacity-70 transition-opacity" style={{ color: G.charcoal }}>
                            {item.name}
                          </Link>
                          <p className="font-sans text-sm" style={{ color: G.muted }}>{item.price}</p>

                          <div className="flex gap-2 mt-2">
                            <Link
                              href={`/saree/${item.id}`}
                              className="flex-1 py-2.5 font-sans text-[10px] uppercase tracking-widest border text-center transition-all duration-300 hover:bg-[#2C2A26] hover:text-white hover:border-[#2C2A26]"
                              style={{ borderColor: `${G.charcoal}30`, color: G.charcoal }}
                            >
                              View Details
                            </Link>
                            <a
                              href={whatsappHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 py-2.5 font-sans text-[10px] uppercase tracking-widest text-center transition-all duration-300"
                              style={{ background: "#128C7E", color: "#fff" }}
                            >
                              Enquire
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* clear all */}
              <div className="flex justify-center pt-6 border-t" style={{ borderColor: G.border }}>
                <button
                  onClick={clear}
                  className="font-sans text-xs uppercase tracking-widest transition-opacity hover:opacity-60"
                  style={{ color: G.muted }}
                >
                  Clear Wishlist
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* footer */}
      <footer className="py-10 px-5 flex flex-col items-center text-center border-t" style={{ background: G.bg, borderColor: G.border }}>
        <Link href="/" className="font-serif text-xl tracking-[0.3em] mb-5 transition-opacity hover:opacity-60" style={{ color: G.charcoal }}>ANANYA</Link>
        <div className="flex flex-wrap justify-center gap-6 mb-4 font-sans uppercase tracking-widest text-[10px]" style={{ color: G.muted }}>
          <Link href="/collections" className="hover:opacity-60">Collections</Link>
          <Link href="/wishlist" className="hover:opacity-60">Wishlist</Link>
          <a href="/#contact" className="hover:opacity-60">Contact</a>
        </div>
        <div className="flex gap-5 mb-4" style={{ color: G.muted }}>
          <a href="https://www.instagram.com/ananyasarees" target="_blank" rel="noopener noreferrer" className="hover:opacity-60"><SiInstagram /></a>
          <a href="https://www.pinterest.com/ananyasarees" target="_blank" rel="noopener noreferrer" className="hover:opacity-60"><SiPinterest /></a>
        </div>
        <p className="font-sans text-[10px] tracking-widest" style={{ color: G.muted }}>&copy; {new Date().getFullYear()} Ananya. All rights reserved.</p>
      </footer>
    </div>
  );
}
