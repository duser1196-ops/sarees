import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "wouter";
import { useCart } from "@/contexts/CartContext";

const G = { bg: "#FAF7F2", gold: "#B8973E", charcoal: "#2C2A26", muted: "#7A7060", border: "rgba(184,151,62,0.18)", cream: "#F3EDE3" };
const INR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function QtyControl({ qty, onInc, onDec }: { qty: number; onInc: () => void; onDec: () => void }) {
  return (
    <div className="flex items-center border" style={{ borderColor: G.border }}>
      <button onClick={onDec} className="w-8 h-8 flex items-center justify-center text-lg transition-colors hover:bg-[#FAF7F2]" style={{ color: G.muted }}>−</button>
      <span className="w-8 text-center font-sans text-sm" style={{ color: G.charcoal }}>{qty}</span>
      <button onClick={onInc} className="w-8 h-8 flex items-center justify-center text-lg transition-colors hover:bg-[#FAF7F2]" style={{ color: G.muted }}>+</button>
    </div>
  );
}

export default function CartPage() {
  const { items, total, count, updateQty, removeItem, clear } = useCart();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen font-sans" style={{ background: G.bg }}>
      {/* nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: G.bg, borderColor: G.border, paddingBlock: "1rem" }}>
        <div className="container mx-auto px-5 md:px-10 flex items-center justify-between">
          <Link href="/collections" className="text-[11px] uppercase tracking-[0.22em] flex items-center gap-1.5 hover:opacity-60 transition-opacity" style={{ color: G.muted }}>
            <svg width="14" height="10" viewBox="0 0 14 10" fill="none"><path d="M5 1L1 5L5 9M1 5H13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Shop
          </Link>
          <Link href="/" className="font-serif text-2xl tracking-[0.28em] hover:opacity-60 transition-opacity" style={{ color: G.charcoal }}>ANANYA</Link>
          <Link href="/user-dashboard" className="text-[11px] uppercase tracking-[0.22em] hover:opacity-60 transition-opacity" style={{ color: G.muted }}>Account</Link>
        </div>
      </nav>

      <div className="pt-24 pb-20 px-5 md:px-10">
        <div className="container mx-auto max-w-5xl">
          <motion.div className="flex flex-col items-center text-center mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="text-[11px] uppercase tracking-[0.35em] mb-3" style={{ color: G.gold }}>Your Selection</span>
            <h1 className="font-serif text-4xl md:text-5xl font-light" style={{ color: G.charcoal }}>Shopping Cart</h1>
            <div className="w-12 h-px mt-4" style={{ background: G.gold }} />
          </motion.div>

          {items.length === 0 ? (
            <motion.div className="flex flex-col items-center py-20 gap-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke={G.muted} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.99-1.61L23 6H6"/>
              </svg>
              <div className="text-center">
                <p className="font-serif text-xl mb-2" style={{ color: G.charcoal }}>Your cart is empty</p>
                <p className="text-sm" style={{ color: G.muted }}>Discover our curated collection of handwoven sarees</p>
              </div>
              <Link href="/collections" className="px-8 py-3 font-sans text-xs uppercase tracking-widest text-white transition-all" style={{ background: G.charcoal }}>
                Browse Collection
              </Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* items */}
              <div className="lg:col-span-2 flex flex-col gap-4">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex gap-4 p-4 bg-white border"
                      style={{ borderColor: G.border }}
                    >
                      <Link href={`/saree/${item.id}`} className="shrink-0">
                        <img src={item.img} alt={item.name} className="w-24 h-32 object-cover" style={{ background: G.cream }} />
                      </Link>
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <Link href={`/saree/${item.id}`}>
                            <h3 className="font-serif text-lg font-light leading-snug hover:opacity-70 transition-opacity" style={{ color: G.charcoal }}>{item.name}</h3>
                          </Link>
                          <p className="text-xs mt-1" style={{ color: G.muted }}>{item.fabric} · {item.category}</p>
                          <p className="font-sans text-sm mt-2 font-medium" style={{ color: G.gold }}>{item.price}</p>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <QtyControl qty={item.qty} onInc={() => updateQty(item.id, item.qty + 1)} onDec={() => updateQty(item.id, item.qty - 1)} />
                          <div className="flex items-center gap-4">
                            <span className="font-sans text-sm font-medium" style={{ color: G.charcoal }}>{INR(item.priceNum * item.qty)}</span>
                            <button onClick={() => removeItem(item.id)} className="text-xs hover:opacity-60 transition-opacity" style={{ color: G.muted }}>
                              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M1 1l14 14M15 1L1 15"/></svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                <div className="flex justify-between items-center pt-2">
                  <button onClick={clear} className="text-[11px] uppercase tracking-widest hover:opacity-60 transition-opacity" style={{ color: G.muted }}>Clear Cart</button>
                  <Link href="/collections" className="text-[11px] uppercase tracking-widest hover:opacity-60 transition-opacity" style={{ color: G.muted }}>Continue Shopping</Link>
                </div>
              </div>

              {/* summary */}
              <div className="lg:col-span-1">
                <div className="sticky top-28 bg-white border p-6" style={{ borderColor: G.border }}>
                  <h2 className="font-serif text-xl font-light mb-5" style={{ color: G.charcoal }}>Order Summary</h2>
                  <div className="flex flex-col gap-3 pb-5 border-b" style={{ borderColor: G.border }}>
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span style={{ color: G.muted }}>{item.name} × {item.qty}</span>
                        <span style={{ color: G.charcoal }}>{INR(item.priceNum * item.qty)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center py-4 border-b" style={{ borderColor: G.border }}>
                    <span className="font-sans text-sm" style={{ color: G.muted }}>Subtotal ({count} items)</span>
                    <span className="font-sans text-base font-medium" style={{ color: G.charcoal }}>{INR(total)}</span>
                  </div>
                  <div className="flex justify-between items-center py-4 border-b" style={{ borderColor: G.border }}>
                    <span className="font-sans text-sm" style={{ color: G.muted }}>Shipping</span>
                    <span className="font-sans text-sm" style={{ color: "#2D6A4F" }}>Free</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 mb-6">
                    <span className="font-serif text-lg" style={{ color: G.charcoal }}>Total</span>
                    <span className="font-serif text-xl" style={{ color: G.charcoal }}>{INR(total)}</span>
                  </div>
                  <button
                    onClick={() => navigate("/checkout")}
                    className="w-full py-4 font-sans text-xs uppercase tracking-[0.25em] text-white transition-all hover:opacity-90"
                    style={{ background: G.charcoal }}
                  >
                    Proceed to Checkout
                  </button>
                  <div className="mt-4 flex items-center justify-center gap-2 text-[10px]" style={{ color: G.muted }}>
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="1" y="4" width="14" height="11" rx="1.5"/><path d="M5 4V3a3 3 0 016 0v1"/></svg>
                    Secure Checkout
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
