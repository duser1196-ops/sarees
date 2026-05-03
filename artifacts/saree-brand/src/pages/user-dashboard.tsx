import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { getMyOrders, updateCustomerMe, type ApiOrder } from "@/services/api";

const G = { bg: "#FAF7F2", gold: "#B8973E", charcoal: "#2C2A26", muted: "#7A7060", border: "rgba(184,151,62,0.18)", cream: "#F3EDE3" };
const INR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const ORDER_STATUS_COLOR: Record<string, string> = {
  pending: "#92400E", confirmed: "#1E40AF", processing: "#6D28D9",
  shipped: "#065F46", delivered: "#166534", cancelled: "#991B1B",
};
const ORDER_STATUS_BG: Record<string, string> = {
  pending: "#FEF3C7", confirmed: "#DBEAFE", processing: "#EDE9FE",
  shipped: "#D1FAE5", delivered: "#DCFCE7", cancelled: "#FEE2E2",
};

type Tab = "profile" | "orders" | "wishlist";

export default function UserDashboardPage() {
  const { customer, isAuthenticated, logout, updateCustomer } = useCustomerAuth();
  const { items: wishlistItems, remove: removeWishlist } = useWishlist();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>("profile");

  const [orders, setOrders]     = useState<ApiOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  /* profile edit */
  const [editing, setEditing]   = useState(false);
  const [name,    setName]      = useState(customer?.name    ?? "");
  const [phone,   setPhone]     = useState(customer?.phone   ?? "");
  const [line1,   setLine1]     = useState(customer?.address?.line1   ?? "");
  const [city,    setCity]      = useState(customer?.address?.city    ?? "");
  const [state,   setState]     = useState(customer?.address?.state   ?? "");
  const [pincode, setPincode]   = useState(customer?.address?.pincode ?? "");
  const [saving,  setSaving]    = useState(false);
  const [saveMsg, setSaveMsg]   = useState("");

  useEffect(() => { if (!isAuthenticated) navigate("/login"); }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (tab !== "orders") return;
    setOrdersLoading(true);
    getMyOrders().then(setOrders).catch(() => {}).finally(() => setOrdersLoading(false));
  }, [tab]);

  /* sync form when customer changes */
  useEffect(() => {
    if (customer) {
      setName(customer.name); setPhone(customer.phone ?? "");
      setLine1(customer.address?.line1   ?? "");
      setCity (customer.address?.city    ?? "");
      setState(customer.address?.state   ?? "");
      setPincode(customer.address?.pincode ?? "");
    }
  }, [customer]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setSaveMsg("");
    try {
      const updated = await updateCustomerMe({ name, phone, address: { line1, city, state, pincode } });
      updateCustomer(updated);
      setSaveMsg("Profile updated successfully!");
      setEditing(false);
    } catch { setSaveMsg("Failed to save. Please try again."); }
    finally   { setSaving(false); setTimeout(() => setSaveMsg(""), 3000); }
  }

  if (!customer) return null;

  return (
    <div className="min-h-screen font-sans" style={{ background: G.bg }}>
      {/* nav */}
      <nav className="border-b" style={{ background: G.bg, borderColor: G.border }}>
        <div className="container mx-auto px-5 md:px-10 py-4 flex items-center justify-between">
          <Link href="/collections" className="text-[11px] uppercase tracking-[0.22em] flex items-center gap-1.5 hover:opacity-60 transition-opacity" style={{ color: G.muted }}>
            <svg width="14" height="10" viewBox="0 0 14 10" fill="none"><path d="M5 1L1 5L5 9M1 5H13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Shop
          </Link>
          <Link href="/" className="font-serif text-2xl tracking-[0.28em] hover:opacity-60 transition-opacity" style={{ color: G.charcoal }}>ANANYA</Link>
          <button onClick={() => { logout(); navigate("/"); }} className="text-[11px] uppercase tracking-widest hover:opacity-60 transition-opacity" style={{ color: G.muted }}>
            Sign Out
          </button>
        </div>
      </nav>

      <div className="container mx-auto max-w-5xl px-5 md:px-10 py-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {/* header */}
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.35em] mb-1" style={{ color: G.gold }}>My Account</p>
            <h1 className="font-serif text-3xl font-light" style={{ color: G.charcoal }}>Hello, {customer.name.split(" ")[0]}</h1>
          </div>

          {/* tabs */}
          <div className="flex gap-0 border-b mb-8" style={{ borderColor: G.border }}>
            {(["profile", "orders", "wishlist"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="px-6 py-3 text-xs uppercase tracking-[0.18em] font-sans border-b-2 transition-all duration-200"
                style={{
                  borderBottomColor: tab === t ? G.gold : "transparent",
                  color: tab === t ? G.charcoal : G.muted,
                }}
              >
                {t === "orders" && orders.length > 0 ? `Orders (${orders.length})` : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          {/* PROFILE */}
          {tab === "profile" && (
            <div className="bg-white border p-6 md:p-8 max-w-lg" style={{ borderColor: G.border }}>
              {saveMsg && <div className="mb-4 px-4 py-3 text-sm rounded" style={{ background: "#F0FFF4", color: "#2D6A4F" }}>{saveMsg}</div>}
              {!editing ? (
                <>
                  {[
                    { label: "Name",    value: customer.name  },
                    { label: "Email",   value: customer.email },
                    { label: "Phone",   value: customer.phone || "—" },
                    { label: "Address", value: customer.address?.line1 ? `${customer.address.line1}, ${customer.address.city}, ${customer.address.state} ${customer.address.pincode}` : "—" },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex flex-col mb-4 pb-4 border-b last:border-0 last:mb-0 last:pb-0" style={{ borderColor: G.border }}>
                      <span className="text-[10px] uppercase tracking-widest mb-1" style={{ color: G.gold }}>{label}</span>
                      <span className="text-sm" style={{ color: G.charcoal }}>{value}</span>
                    </div>
                  ))}
                  <button onClick={() => setEditing(true)} className="mt-6 px-6 py-2.5 font-sans text-xs uppercase tracking-widest border hover:opacity-70 transition-opacity" style={{ borderColor: G.charcoal, color: G.charcoal }}>
                    Edit Profile
                  </button>
                </>
              ) : (
                <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
                  {[
                    { label: "Full Name",  value: name,    set: setName,    type: "text" },
                    { label: "Phone",      value: phone,   set: setPhone,   type: "tel"  },
                    { label: "Address",    value: line1,   set: setLine1,   type: "text", placeholder: "House / Street" },
                    { label: "City",       value: city,    set: setCity,    type: "text" },
                    { label: "State",      value: state,   set: setState,   type: "text" },
                    { label: "Pincode",    value: pincode, set: setPincode, type: "text" },
                  ].map(({ label, value, set, type, placeholder }) => (
                    <div key={label}>
                      <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5" style={{ color: G.muted }}>{label}</label>
                      <input type={type} value={value} onChange={(e) => set(e.target.value)} placeholder={placeholder}
                        className="w-full px-3 py-2.5 text-sm border outline-none" style={{ borderColor: G.border, color: G.charcoal, background: "transparent" }} />
                    </div>
                  ))}
                  <div className="flex gap-3 mt-2">
                    <button type="submit" disabled={saving} className="px-6 py-2.5 font-sans text-xs uppercase tracking-widest text-white" style={{ background: G.charcoal, opacity: saving ? 0.7 : 1 }}>
                      {saving ? "Saving…" : "Save"}
                    </button>
                    <button type="button" onClick={() => setEditing(false)} className="px-6 py-2.5 font-sans text-xs uppercase tracking-widest" style={{ color: G.muted }}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ORDERS */}
          {tab === "orders" && (
            <div>
              {ordersLoading ? (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: G.gold, borderTopColor: "transparent" }} />
                </div>
              ) : orders.length === 0 ? (
                <div className="flex flex-col items-center py-16 gap-4">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={G.muted} strokeWidth="1.2" strokeLinecap="round"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>
                  <p className="font-serif text-lg" style={{ color: G.charcoal }}>No orders yet</p>
                  <Link href="/collections" className="px-6 py-2.5 text-xs uppercase tracking-widest text-white font-sans" style={{ background: G.charcoal }}>Browse Collection</Link>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {orders.map((order) => (
                    <div key={order._id} className="bg-white border p-5" style={{ borderColor: G.border }}>
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div>
                          <p className="text-[11px] uppercase tracking-widest mb-0.5" style={{ color: G.gold }}>Order #{order._id.slice(-8).toUpperCase()}</p>
                          <p className="text-xs" style={{ color: G.muted }}>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium" style={{ background: ORDER_STATUS_BG[order.orderStatus] ?? "#F5F5F5", color: ORDER_STATUS_COLOR[order.orderStatus] ?? G.charcoal }}>
                            {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                          </span>
                          <span className="text-sm font-medium" style={{ color: G.charcoal }}>{INR(order.total)}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {order.items.map((it, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs" style={{ color: G.muted }}>
                            {it.img && <img src={it.img} alt={it.title} className="w-10 h-12 object-cover" />}
                            <span>{it.title} × {it.qty}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* WISHLIST */}
          {tab === "wishlist" && (
            <div>
              {wishlistItems.length === 0 ? (
                <div className="flex flex-col items-center py-16 gap-4">
                  <svg width="48" height="48" viewBox="0 0 20 20" fill="none" stroke={G.muted} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"/>
                  </svg>
                  <p className="font-serif text-lg" style={{ color: G.charcoal }}>Your wishlist is empty</p>
                  <Link href="/collections" className="px-6 py-2.5 text-xs uppercase tracking-widest text-white font-sans" style={{ background: G.charcoal }}>Discover Sarees</Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {wishlistItems.map((item) => (
                    <div key={item.id} className="group relative">
                      <Link href={`/saree/${item.id}`}>
                        <img src={item.img} alt={item.name} className="w-full aspect-[3/4] object-cover" style={{ background: G.cream }} />
                        <div className="mt-2">
                          <p className="font-serif text-sm" style={{ color: G.charcoal }}>{item.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: G.muted }}>{item.price}</p>
                        </div>
                      </Link>
                      <button onClick={() => removeWishlist(item.id)} className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: "rgba(255,255,255,0.9)" }}>
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={G.muted} strokeWidth="1.8" strokeLinecap="round"><path d="M1 1l10 10M11 1L1 11"/></svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
