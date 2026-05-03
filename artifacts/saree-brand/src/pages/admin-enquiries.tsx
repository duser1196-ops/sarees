import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "wouter";
import {
  getToken, clearToken,
  getEnquiries, updateEnquiryStatus as apiUpdateStatus,
  type ApiEnquiry,
} from "@/services/api";
import { SITE } from "@/config/site";

/* ─── palette ─────────────────────────────────────── */
const C = {
  sidebar: "#16151A",
  sidebarHover: "#1F1E25",
  sidebarActive: "#25232D",
  sidebarBorder: "rgba(255,255,255,0.06)",
  bg: "#F4F3F1",
  surface: "#FFFFFF",
  border: "#E8E5E0",
  text: "#1A1917",
  muted: "#74716A",
  subtle: "#A09C94",
  gold: "#B8973E",
  goldLight: "#F5EDD6",
  green: "#2D9B6E",
  greenLight: "#E6F5EF",
  blue: "#2D6FB8",
  blueLight: "#E6EEFA",
  red: "#C0392B",
  redLight: "#FCECEA",
};

/* ─── nav config ──────────────────────────────────── */
const NAV = [
  { label: "Overview",    href: "/admin/dashboard",  icon: <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="7" height="7" rx="1"/><rect x="11" y="2" width="7" height="7" rx="1"/><rect x="2" y="11" width="7" height="7" rx="1"/><rect x="11" y="11" width="7" height="7" rx="1"/></svg> },
  { label: "Sarees",      href: "/admin/inventory",  icon: <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h12M4 8h12M4 12h8M4 16h5"/></svg> },
  { label: "Collections", href: "/admin/inventory",  icon: <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5l8-3 8 3v10l-8 3-8-3V5z"/><path d="M10 2v16M2 5l8 3 8-3"/></svg> },
  { label: "Enquiries",   href: "/admin/enquiries",  icon: <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 4h16v11a1 1 0 01-1 1H3a1 1 0 01-1-1V4z"/><path d="M2 4l8 7 8-7"/></svg> },
  { label: "Content",     href: "/admin/content",    icon: <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 5h14M3 9h10M3 13h8"/></svg> },
];

/* ─── sidebar ─────────────────────────────────────── */
function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [location] = useLocation();

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-30 md:hidden"
            style={{ background: "rgba(0,0,0,0.45)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className="fixed top-0 left-0 h-full z-40 flex flex-col select-none"
        style={{ width: 224, background: C.sidebar, borderRight: `1px solid ${C.sidebarBorder}` }}
        initial={false}
        animate={{ x: open ? 0 : -224 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* brand */}
        <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: C.sidebarBorder }}>
          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: C.gold }}>
            <span className="font-serif text-xs text-white font-bold">A</span>
          </div>
          <div>
            <p className="font-serif text-sm tracking-widest text-white leading-none">ANANYA</p>
            <p className="font-sans text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>Admin</p>
          </div>
        </div>

        {/* nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-0.5">
          {NAV.map((item) => {
            const active = location === item.href;
            return (
              <Link
                key={item.label + item.href}
                href={item.href}
                onClick={onClose}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors duration-150 relative"
                style={{
                  background: active ? C.sidebarActive : "transparent",
                  color: active ? "#fff" : "rgba(255,255,255,0.45)",
                }}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r" style={{ background: C.gold }} />
                )}
                <span style={{ color: active ? C.gold : "rgba(255,255,255,0.35)" }}>{item.icon}</span>
                <span className="font-sans text-[13px] font-medium flex-1">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* bottom */}
        <div className="border-t px-3 py-4 flex flex-col gap-0.5" style={{ borderColor: C.sidebarBorder }}>
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-150"
            style={{ color: "rgba(255,255,255,0.4)" }}
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3h5v5M11 9l6-6"/><path d="M17 12v5H3V3h5"/></svg>
            <span className="font-sans text-[13px]">View Site</span>
          </Link>
          <div className="mt-2 flex items-center gap-3 px-3 py-2.5 rounded-lg border" style={{ borderColor: C.sidebarBorder }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: C.gold }}>
              <span className="font-sans text-[11px] font-semibold text-white">PA</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans text-[12px] text-white truncate">Priya Anand</p>
              <p className="font-sans text-[10px] truncate" style={{ color: "rgba(255,255,255,0.35)" }}>Admin</p>
            </div>
            <button
              onClick={() => { clearToken(); window.location.href = "/admin"; }}
              className="transition-opacity hover:opacity-60"
              style={{ color: "rgba(255,255,255,0.3)" }}
              title="Sign out"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 2h4v4M14 2l-6 6M6 4H3a1 1 0 00-1 1v8a1 1 0 001 1h8a1 1 0 001-1v-3"/>
              </svg>
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}

/* ─── status badge ────────────────────────────────── */
const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  new:       { bg: C.goldLight,  text: C.gold,  label: "New" },
  contacted: { bg: C.blueLight,  text: C.blue,  label: "Contacted" },
  closed:    { bg: C.greenLight, text: C.green, label: "Closed" },
};

function StatusBadge({ status }: { status: ApiEnquiry["status"] }) {
  const s = STATUS_STYLES[status] ?? { bg: "#eee", text: "#666", label: status };
  return (
    <span
      className="font-sans text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap"
      style={{ background: s.bg, color: s.text }}
    >
      {s.label}
    </span>
  );
}

/* ─── page ────────────────────────────────────────── */
export default function AdminEnquiriesPage() {
  const [, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enquiries, setEnquiries]     = useState<ApiEnquiry[]>([]);
  const [loading, setLoading]         = useState(true);
  const [filter, setFilter]           = useState<string>("all");
  const [updatingId, setUpdatingId]   = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) { navigate("/admin"); return; }
    loadEnquiries();
  }, []);

  async function loadEnquiries() {
    setLoading(true);
    try {
      const { enquiries: data } = await getEnquiries({ limit: 100 });
      setEnquiries(data);
    } catch {
      /* DB offline — show empty state */
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(id: string, status: ApiEnquiry["status"]) {
    setUpdatingId(id);
    try {
      const updated = await apiUpdateStatus(id, status);
      setEnquiries((prev) => prev.map((e) => (e._id === id ? updated : e)));
    } catch { /* silently ignore */ }
    finally { setUpdatingId(null); }
  }

  const filtered = filter === "all" ? enquiries : enquiries.filter((e) => e.status === filter);
  const counts = {
    all:       enquiries.length,
    new:       enquiries.filter((e) => e.status === "new").length,
    contacted: enquiries.filter((e) => e.status === "contacted").length,
    closed:    enquiries.filter((e) => e.status === "closed").length,
  };

  return (
    <div className="min-h-screen flex" style={{ background: C.bg }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* main */}
      <div className="flex-1 md:ml-56 flex flex-col min-h-screen min-w-0">
        {/* topbar */}
        <header
          className="h-14 flex items-center gap-4 px-5 md:px-6 border-b shrink-0"
          style={{ background: C.surface, borderColor: C.border }}
        >
          <button
            className="md:hidden p-1.5 rounded transition-colors"
            style={{ color: C.muted }}
            onClick={() => setSidebarOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M3 5h14M3 10h14M3 15h14"/>
            </svg>
          </button>
          <div className="flex-1">
            <h1 className="font-sans font-semibold text-sm" style={{ color: C.text }}>Enquiries</h1>
            <p className="font-sans text-[11px]" style={{ color: C.subtle }}>Customer enquiries & leads</p>
          </div>
          <button
            onClick={loadEnquiries}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border font-sans text-xs transition-opacity hover:opacity-70"
            style={{ borderColor: C.border, color: C.muted }}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 8a7 7 0 1013.6-2.4M14 2v4h-4"/>
            </svg>
            Refresh
          </button>
        </header>

        <div className="flex-1 p-5 md:p-6 flex flex-col gap-6">

          {/* filter tabs */}
          <div className="flex gap-2 flex-wrap">
            {(["all", "new", "contacted", "closed"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-sans text-xs font-medium transition-all duration-150 border"
                style={{
                  background: filter === f ? C.text : C.surface,
                  color:      filter === f ? "#fff" : C.muted,
                  borderColor: filter === f ? C.text : C.border,
                }}
              >
                <span className="capitalize">{f === "all" ? "All" : f}</span>
                <span
                  className="px-1.5 py-0.5 rounded-full text-[10px]"
                  style={{
                    background: filter === f ? "rgba(255,255,255,0.2)" : C.bg,
                    color: filter === f ? "#fff" : C.subtle,
                  }}
                >
                  {counts[f]}
                </span>
              </button>
            ))}
          </div>

          {/* table */}
          <div
            className="rounded-xl border flex flex-col overflow-hidden"
            style={{ background: C.surface, borderColor: C.border }}
          >
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <motion.div
                  className="w-6 h-6 rounded-full border-2 border-t-transparent"
                  style={{ borderColor: `${C.gold} ${C.gold} ${C.gold} transparent` }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                />
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-center px-6">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke={C.subtle} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="6" width="24" height="20" rx="2"/><path d="M4 10l12 9 12-9"/>
                </svg>
                <p className="font-sans text-sm font-medium" style={{ color: C.text }}>No enquiries yet</p>
                <p className="font-sans text-xs" style={{ color: C.subtle }}>
                  Enquiries submitted through the contact form and saree pages will appear here.
                </p>
              </div>
            ) : (
              <>
                {/* desktop table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                        {["Customer", "Saree", "Message", "Date", "Status", ""].map((h) => (
                          <th key={h} className="px-5 py-3 font-sans text-[11px] uppercase tracking-[0.15em] font-medium" style={{ color: C.subtle }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((enq, i) => (
                        <motion.tr
                          key={enq._id}
                          className="border-b last:border-0"
                          style={{ borderColor: C.border }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.25, delay: i * 0.04 }}
                        >
                          <td className="px-5 py-4">
                            <p className="font-sans text-sm font-medium" style={{ color: C.text }}>
                              {enq.customerName || <span style={{ color: C.subtle }}>—</span>}
                            </p>
                            {enq.customerPhone && (
                              <p className="font-sans text-xs mt-0.5" style={{ color: C.muted }}>{enq.customerPhone}</p>
                            )}
                            {enq.customerEmail && (
                              <p className="font-sans text-xs" style={{ color: C.muted }}>{enq.customerEmail}</p>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-sans text-sm" style={{ color: C.text }}>{enq.sareeTitle || "—"}</p>
                          </td>
                          <td className="px-5 py-4 max-w-[220px]">
                            <p className="font-sans text-xs leading-relaxed line-clamp-2" style={{ color: C.muted }}>
                              {enq.message || <span style={{ color: C.subtle }}>No message</span>}
                            </p>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <p className="font-sans text-xs" style={{ color: C.muted }}>
                              {new Date(enq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </p>
                          </td>
                          <td className="px-5 py-4">
                            <StatusBadge status={enq.status} />
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              {/* WhatsApp reply */}
                              {enq.customerPhone && (
                                <a
                                  href={`https://wa.me/${enq.customerPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${enq.customerName || ""}, thank you for your enquiry about ${enq.sareeTitle || "our collection"}. We'd love to help you!`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-center w-7 h-7 rounded transition-opacity hover:opacity-70"
                                  style={{ background: "#25D366", color: "#fff" }}
                                  title="Reply on WhatsApp"
                                >
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.552 4.113 1.523 5.843L0 24l6.334-1.507A11.946 11.946 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.844 0-3.574-.48-5.072-1.32l-.364-.209-3.764.896.954-3.667-.235-.381A9.956 9.956 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
                                  </svg>
                                </a>
                              )}
                              {/* status dropdown */}
                              <select
                                value={enq.status}
                                disabled={updatingId === enq._id}
                                onChange={(e) => handleStatusChange(enq._id, e.target.value as ApiEnquiry["status"])}
                                className="font-sans text-xs rounded border px-2 py-1 outline-none cursor-pointer"
                                style={{ borderColor: C.border, color: C.text, background: C.bg }}
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="closed">Closed</option>
                              </select>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* mobile list */}
                <div className="md:hidden flex flex-col divide-y" style={{ borderColor: C.border }}>
                  {filtered.map((enq) => (
                    <div key={enq._id} className="p-5 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-sans text-sm font-medium" style={{ color: C.text }}>
                            {enq.customerName || "Unknown customer"}
                          </p>
                          {enq.customerPhone && (
                            <p className="font-sans text-xs mt-0.5" style={{ color: C.muted }}>{enq.customerPhone}</p>
                          )}
                        </div>
                        <StatusBadge status={enq.status} />
                      </div>
                      <p className="font-sans text-xs" style={{ color: C.gold }}>{enq.sareeTitle}</p>
                      {enq.message && (
                        <p className="font-sans text-xs leading-relaxed line-clamp-2" style={{ color: C.muted }}>{enq.message}</p>
                      )}
                      <div className="flex items-center gap-2">
                        {enq.customerPhone && (
                          <a
                            href={`https://wa.me/${enq.customerPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${enq.customerName || ""}, thank you for your enquiry about ${enq.sareeTitle}!`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded font-sans text-xs font-medium"
                            style={{ background: "#25D366", color: "#fff" }}
                          >
                            WhatsApp Reply
                          </a>
                        )}
                        <select
                          value={enq.status}
                          disabled={updatingId === enq._id}
                          onChange={(e) => handleStatusChange(enq._id, e.target.value as ApiEnquiry["status"])}
                          className="font-sans text-xs rounded border px-2 py-1.5 outline-none"
                          style={{ borderColor: C.border, color: C.text, background: C.surface }}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
