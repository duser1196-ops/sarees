import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "wouter";
import { getAllOrders, updateOrderStatus, type ApiOrder } from "@/services/api";
import { getToken, clearToken } from "@/services/api";

const C = {
  sidebar: "#16151A", sidebarBorder: "rgba(255,255,255,0.06)", sidebarActive: "#25232D",
  bg: "#F4F3F1", surface: "#FFFFFF", border: "#E8E5E0",
  text: "#1A1917", muted: "#74716A", subtle: "#A09C94",
  gold: "#B8973E", goldLight: "#F5EDD6",
  green: "#2D9B6E", greenLight: "#E6F5EF",
  red: "#C0392B", redLight: "#FCECEA",
  blue: "#2563EB", blueLight: "#DBEAFE",
};

const NAV_ITEMS = [
  { label: "Overview",   href: "/admin/dashboard",  icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="7" height="7" rx="1"/><rect x="11" y="2" width="7" height="7" rx="1"/><rect x="2" y="11" width="7" height="7" rx="1"/><rect x="11" y="11" width="7" height="7" rx="1"/></svg> },
  { label: "Inventory",  href: "/admin/inventory",  icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 4h12M4 8h12M4 12h8M4 16h5"/></svg> },
  { label: "Orders",     href: "/admin/orders",     icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h4M9 15h2"/></svg> },
  { label: "Customers",  href: "/admin/customers",  icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M16 17v-1.5a3 3 0 00-3-3H7a3 3 0 00-3 3V17"/><circle cx="10" cy="7" r="3"/></svg> },
  { label: "Enquiries",  href: "/admin/enquiries",  icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h16v11a1 1 0 01-1 1H3a1 1 0 01-1-1V4z"/><path d="M2 4l8 7 8-7"/></svg> },
  { label: "Content",    href: "/admin/content",    icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="2" y="3" width="16" height="14" rx="1.5"/><path d="M6 7h8M6 11h5"/></svg> },
];

const ORDER_STATUS_OPTS = ["pending","confirmed","processing","shipped","delivered","cancelled"] as const;
type OrderStatus = typeof ORDER_STATUS_OPTS[number];

const STATUS_COLOR: Record<OrderStatus, { bg: string; color: string }> = {
  pending:    { bg: "#FEF3C7", color: "#92400E" },
  confirmed:  { bg: "#DBEAFE", color: "#1E40AF" },
  processing: { bg: "#EDE9FE", color: "#6D28D9" },
  shipped:    { bg: "#D1FAE5", color: "#065F46" },
  delivered:  { bg: "#DCFCE7", color: "#166534" },
  cancelled:  { bg: "#FEE2E2", color: "#991B1B" },
};

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [location] = useLocation();
  return (
    <>
      <AnimatePresence>
        {open && <motion.div className="fixed inset-0 z-30 md:hidden" style={{ background: "rgba(0,0,0,0.4)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />}
      </AnimatePresence>
      <motion.aside className="fixed top-0 left-0 h-full z-40 flex flex-col" style={{ width: 224, background: C.sidebar, borderRight: `1px solid ${C.sidebarBorder}` }} initial={false} animate={{ x: open ? 0 : -224 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
        <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: C.sidebarBorder }}>
          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: C.gold }}><span className="font-serif text-xs text-white font-bold">A</span></div>
          <div><p className="font-serif text-sm tracking-widest text-white leading-none">ANANYA</p><p className="font-sans text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>Admin</p></div>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = location === item.href;
            return (
              <Link key={item.label} href={item.href} className="flex items-center gap-3 px-3 py-2.5 rounded-lg relative transition-colors" style={{ background: active ? C.sidebarActive : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.45)" }}>
                {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r" style={{ background: C.gold }} />}
                <span style={{ color: active ? C.gold : "rgba(255,255,255,0.35)" }}>{item.icon}</span>
                <span className="font-sans text-[13px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t px-3 py-4 flex flex-col gap-0.5" style={{ borderColor: C.sidebarBorder }}>
          <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg" style={{ color: "rgba(255,255,255,0.4)" }}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 3h4v4M10 6l6-6"/><path d="M16 10v6H2V2h6"/></svg>
            <span className="font-sans text-[13px]">View Site</span>
          </Link>
          <button onClick={() => { clearToken(); window.location.href = "/admin"; }} className="flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-left" style={{ color: "rgba(255,255,255,0.4)" }}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3M10 5l3 3-3 3M13 8H6"/></svg>
            <span className="font-sans text-[13px]">Logout</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
}

const INR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function AdminOrdersPage() {
  const token = getToken();
  const [, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders]   = useState<ApiOrder[]>([]);
  const [total,  setTotal]    = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => { if (!token) navigate("/admin"); }, [token, navigate]);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    getAllOrders({ orderStatus: filterStatus === "all" ? undefined : filterStatus, limit: 50 })
      .then(({ orders: data, total: t }) => { setOrders(data); setTotal(t); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filterStatus]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  async function handleStatusChange(orderId: string, status: string) {
    setUpdating(orderId);
    try {
      const updated = await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => o._id === orderId ? updated : o));
    } catch { /* noop */ }
    finally { setUpdating(null); }
  }

  return (
    <div className="min-h-screen font-sans" style={{ background: C.bg }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div style={{ marginLeft: 0 }} className="md:ml-56">
        {/* topbar */}
        <div className="flex items-center justify-between px-5 py-4 border-b bg-white" style={{ borderColor: C.border }}>
          <div className="flex items-center gap-3">
            <button className="md:hidden" onClick={() => setSidebarOpen(true)}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={C.muted} strokeWidth="1.5"><path d="M3 5h14M3 10h14M3 15h14"/></svg>
            </button>
            <div>
              <p className="font-sans font-semibold text-sm" style={{ color: C.text }}>Orders</p>
              <p className="font-sans text-[11px]" style={{ color: C.subtle }}>{total} total orders</p>
            </div>
          </div>
        </div>

        <div className="p-5 md:p-6">
          {/* filter tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {["all", ...ORDER_STATUS_OPTS].map((s) => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className="px-4 py-1.5 rounded-full font-sans text-xs transition-all"
                style={{ background: filterStatus === s ? C.text : C.surface, color: filterStatus === s ? "#fff" : C.muted, border: `1px solid ${filterStatus === s ? C.text : C.border}` }}>
                {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-7 h-7 border-2 rounded-full animate-spin" style={{ borderColor: C.gold, borderTopColor: "transparent" }} />
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center py-16 gap-3">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={C.subtle} strokeWidth="1.2" strokeLinecap="round"><path d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
              <p className="font-sans text-sm" style={{ color: C.muted }}>No orders found</p>
            </div>
          ) : (
            <div className="rounded-xl border overflow-hidden" style={{ borderColor: C.border, background: C.surface }}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b" style={{ borderColor: C.border, background: "#FAFAF9" }}>
                      {["Order ID", "Customer", "Items", "Total", "Payment", "Status", "Date", "Action"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 font-sans text-[11px] uppercase tracking-[0.12em]" style={{ color: C.subtle }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const sc = STATUS_COLOR[order.orderStatus as OrderStatus] ?? { bg: "#F5F5F5", color: C.muted };
                      return (
                        <tr key={order._id} className="border-b last:border-0 hover:bg-[#FAFAF9] transition-colors" style={{ borderColor: C.border }}>
                          <td className="px-4 py-3 font-mono text-xs" style={{ color: C.gold }}>#{order._id.slice(-8).toUpperCase()}</td>
                          <td className="px-4 py-3">
                            <p className="font-sans text-sm" style={{ color: C.text }}>{order.customerName}</p>
                            <p className="font-sans text-[11px]" style={{ color: C.subtle }}>{order.customerPhone}</p>
                          </td>
                          <td className="px-4 py-3 font-sans text-sm" style={{ color: C.muted }}>{order.items.length} item{order.items.length > 1 ? "s" : ""}</td>
                          <td className="px-4 py-3 font-sans text-sm font-medium" style={{ color: C.text }}>{INR(order.total)}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide" style={{
                              background: order.paymentStatus === "paid" ? C.greenLight : order.paymentStatus === "cod" ? C.blueLight : C.redLight,
                              color: order.paymentStatus === "paid" ? C.green : order.paymentStatus === "cod" ? C.blue : C.red,
                            }}>
                              {order.paymentStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ background: sc.bg, color: sc.color }}>
                              {order.orderStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-sans text-[11px]" style={{ color: C.subtle }}>
                            {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={order.orderStatus}
                              onChange={(e) => handleStatusChange(order._id, e.target.value)}
                              disabled={updating === order._id}
                              className="text-xs border rounded px-2 py-1 outline-none transition-all"
                              style={{ borderColor: C.border, color: C.text, background: C.surface }}
                            >
                              {ORDER_STATUS_OPTS.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
