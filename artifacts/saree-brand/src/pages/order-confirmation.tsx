import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { getOrderById, type ApiOrder } from "@/services/api";

const G = { bg: "#FAF7F2", gold: "#B8973E", charcoal: "#2C2A26", muted: "#7A7060", border: "rgba(184,151,62,0.18)", green: "#2D6A4F" };
const INR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const STATUS_LABELS: Record<string, string> = {
  pending:    "Order Placed",
  confirmed:  "Confirmed",
  processing: "Processing",
  shipped:    "Shipped",
  delivered:  "Delivered",
  cancelled:  "Cancelled",
};

export default function OrderConfirmationPage() {
  const params   = new URLSearchParams(window.location.search);
  const orderId  = params.get("orderId");
  const status   = params.get("status");
  const isCOD    = status === "cod";
  const isFailed = status === "failed";

  const [order,   setOrder]   = useState<ApiOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) { setLoading(false); return; }
    getOrderById(orderId)
      .then(setOrder)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orderId]);

  if (isFailed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5 font-sans" style={{ background: G.bg }}>
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "#FFF5F5" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#C53030" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M8 8l8 8M16 8l-8 8"/></svg>
          </div>
          <h1 className="font-serif text-3xl mb-3" style={{ color: G.charcoal }}>Payment Failed</h1>
          <p className="text-sm mb-8" style={{ color: G.muted }}>Your payment could not be processed. Your cart items are still saved.</p>
          <Link href="/checkout" className="inline-block px-8 py-3 text-white font-sans text-xs uppercase tracking-widest" style={{ background: G.charcoal }}>Try Again</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans" style={{ background: G.bg }}>
      <nav className="border-b px-5 md:px-10 py-4" style={{ background: G.bg, borderColor: G.border }}>
        <div className="container mx-auto flex justify-between items-center">
          <Link href="/" className="font-serif text-2xl tracking-[0.28em] hover:opacity-60 transition-opacity" style={{ color: G.charcoal }}>ANANYA</Link>
          <Link href="/user-dashboard" className="text-[11px] uppercase tracking-widest hover:opacity-60 transition-opacity" style={{ color: G.muted }}>My Account</Link>
        </div>
      </nav>

      <div className="py-16 px-5 md:px-10">
        <div className="container mx-auto max-w-2xl">
          <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <motion.div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: isCOD ? "#EBF5FF" : "#F0FFF4" }}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
            >
              {isCOD ? (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"><path d="M9 12l2 2 4-4"/><path d="M12 2a10 10 0 100 20A10 10 0 0012 2z"/></svg>
              ) : (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={G.green} strokeWidth="2" strokeLinecap="round"><path d="M3 12l7 7 11-11"/></svg>
              )}
            </motion.div>

            <h1 className="font-serif text-3xl md:text-4xl font-light mb-3" style={{ color: G.charcoal }}>
              {isCOD ? "Order Placed!" : "Payment Successful!"}
            </h1>
            <p className="text-sm max-w-sm mx-auto leading-relaxed" style={{ color: G.muted }}>
              {isCOD
                ? "Your order has been placed. Please keep the exact amount ready for delivery."
                : "Your payment was received and your order is confirmed. We'll notify you when it ships."}
            </p>
            {orderId && <p className="mt-3 text-[11px] uppercase tracking-widest" style={{ color: G.gold }}>Order ID: {orderId.slice(-8).toUpperCase()}</p>}
          </motion.div>

          {loading && (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: G.gold, borderTopColor: "transparent" }} />
            </div>
          )}

          {order && !loading && (
            <motion.div className="bg-white border" style={{ borderColor: G.border }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="px-6 py-4 border-b" style={{ borderColor: G.border }}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  {[
                    { label: "Status",   value: STATUS_LABELS[order.orderStatus] ?? order.orderStatus },
                    { label: "Payment",  value: order.paymentStatus === "paid" ? "Paid" : order.paymentStatus === "cod" ? "Cash on Delivery" : order.paymentStatus },
                    { label: "Items",    value: `${order.items.length} piece${order.items.length > 1 ? "s" : ""}` },
                    { label: "Total",    value: INR(order.total) },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: G.muted }}>{label}</p>
                      <p className="font-sans text-sm font-medium" style={{ color: G.charcoal }}>{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="px-6 py-4 border-b" style={{ borderColor: G.border }}>
                <h3 className="font-serif text-sm mb-3" style={{ color: G.charcoal }}>Items Ordered</h3>
                {order.items.map((it, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b last:border-0 text-sm" style={{ borderColor: G.border }}>
                    <span style={{ color: G.charcoal }}>{it.title} × {it.qty}</span>
                    <span style={{ color: G.muted }}>{INR(it.price * it.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="px-6 py-4">
                <h3 className="font-serif text-sm mb-2" style={{ color: G.charcoal }}>Delivery Address</h3>
                <p className="text-sm" style={{ color: G.muted }}>
                  {order.shippingAddress.name}, {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.state} – {order.shippingAddress.pincode}
                </p>
              </div>
            </motion.div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link href="/user-dashboard" className="px-8 py-3 font-sans text-xs uppercase tracking-widest text-white text-center" style={{ background: G.charcoal }}>
              View My Orders
            </Link>
            <Link href="/collections" className="px-8 py-3 font-sans text-xs uppercase tracking-widest border text-center hover:opacity-70 transition-opacity" style={{ borderColor: G.gold, color: G.gold }}>
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
