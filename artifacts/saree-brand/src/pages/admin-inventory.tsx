import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "wouter";
import {
  getToken, clearToken, getAllSarees, getCollections, createSaree, updateSaree,
  deleteSaree, createCollection, deleteCollection,
  type UISaree, type ApiCollection,
} from "@/services/api";
import { useToast } from "@/components/NotificationToast";

const C = {
  sidebar: "#16151A", sidebarBorder: "rgba(255,255,255,0.06)", sidebarActive: "#25232D",
  bg: "#F4F3F1", surface: "#FFFFFF", border: "#E8E5E0", borderStrong: "#D4CFC7",
  text: "#1A1917", muted: "#74716A", subtle: "#A09C94",
  gold: "#B8973E", goldLight: "#F5EDD6",
  green: "#2D9B6E", greenLight: "#E6F5EF",
  red: "#C0392B", redLight: "#FCECEA",
};

const NAV_ITEMS = [
  { label: "Overview",   href: "/admin/dashboard",  icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="7" height="7" rx="1"/><rect x="11" y="2" width="7" height="7" rx="1"/><rect x="2" y="11" width="7" height="7" rx="1"/><rect x="11" y="11" width="7" height="7" rx="1"/></svg> },
  { label: "Inventory",  href: "/admin/inventory",  icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 4h12M4 8h12M4 12h8M4 16h5"/></svg> },
  { label: "Orders",     href: "/admin/orders",     icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h4M9 15h2"/></svg> },
  { label: "Customers",  href: "/admin/customers",  icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M16 17v-1.5a3 3 0 00-3-3H7a3 3 0 00-3 3V17"/><circle cx="10" cy="7" r="3"/></svg> },
  { label: "Content",    href: "/admin/content",    icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="2" y="3" width="16" height="14" rx="1.5"/><path d="M6 7h8M6 11h5"/></svg> },
  { label: "Enquiries",  href: "/admin/enquiries",  icon: <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h16v11a1 1 0 01-1 1H3a1 1 0 01-1-1V4z"/><path d="M2 4l8 7 8-7"/></svg> },
];

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [location] = useLocation();
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-30 md:hidden" style={{ background: "rgba(0,0,0,0.4)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
        )}
      </AnimatePresence>
      <motion.aside
        className="fixed top-0 left-0 h-full z-40 flex flex-col"
        style={{ width: 224, background: C.sidebar, borderRight: `1px solid ${C.sidebarBorder}` }}
        initial={false}
        animate={{ x: open ? 0 : -224 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: C.sidebarBorder }}>
          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: C.gold }}>
            <span className="font-serif text-xs text-white font-bold">A</span>
          </div>
          <div>
            <p className="font-serif text-sm tracking-widest text-white leading-none">ANANYA</p>
            <p className="font-sans text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>Admin</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = location === item.href;
            return (
              <Link key={item.label} href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg relative transition-colors"
                style={{ background: active ? C.sidebarActive : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.45)" }}
              >
                {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r" style={{ background: C.gold }} />}
                <span style={{ color: active ? C.gold : "rgba(255,255,255,0.35)" }}>{item.icon}</span>
                <span className="font-sans text-[13px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t px-3 py-4 flex flex-col gap-1" style={{ borderColor: C.sidebarBorder }}>
          <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors" style={{ color: "rgba(255,255,255,0.4)" }}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 3h4v4M10 6l6-6"/><path d="M16 10v6H2V2h6"/></svg>
            <span className="font-sans text-[13px]">View Site</span>
          </Link>
          <button
            onClick={() => { clearToken(); window.location.href = "/admin"; }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-left transition-colors"
            style={{ color: "rgba(255,255,255,0.4)" }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3M10 5l3 3-3 3M13 8H6"/></svg>
            <span className="font-sans text-[13px]">Logout</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
}

interface SareeModalProps {
  mode: "add" | "edit";
  saree?: UISaree;
  collections: ApiCollection[];
  onClose: () => void;
  onSuccess: () => void;
}

function SareeModal({ mode, saree, collections, onClose, onSuccess }: SareeModalProps) {
  const { push } = useToast();
  const [title, setTitle] = useState(saree?.name ?? "");
  const [price, setPrice] = useState(saree ? String(saree.priceNum) : "");
  const [fabric, setFabric] = useState(saree?.fabric ?? "");
  const [collectionId, setCollectionId] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>(saree?.images ?? []);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    setFiles(selected);
    setPreviews(selected.map((f) => URL.createObjectURL(f)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !price || !fabric.trim()) return;
    if (mode === "add" && (!collectionId || files.length === 0)) {
      push({ kind: "error", title: "Missing fields", body: "Select a collection and upload at least one image." });
      return;
    }
    setSaving(true);
    try {
      if (mode === "add") {
        await createSaree({ title: title.trim(), price: Number(price), fabric: fabric.trim(), collection: collectionId, images: files });
        push({ kind: "success", title: "Saree added!", body: title });
      } else if (mode === "edit" && saree) {
        await updateSaree(saree.id, {
          title: title.trim(), price: Number(price), fabric: fabric.trim(),
          ...(collectionId ? { collection: collectionId } : {}),
          ...(files.length ? { images: files } : {}),
        });
        push({ kind: "success", title: "Saree updated!", body: title });
      }
      onSuccess();
      onClose();
    } catch (err) {
      push({ kind: "error", title: "Failed", body: (err as Error).message });
    } finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(26,25,23,0.6)", backdropFilter: "blur(4px)" }} onClick={onClose}>
      <motion.div
        className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: C.surface }}
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: C.border }}>
          <h2 className="font-sans font-semibold text-base" style={{ color: C.text }}>
            {mode === "add" ? "Add New Saree" : "Edit Saree"}
          </h2>
          <button onClick={onClose} className="p-1 rounded transition-colors hover:bg-[#F4F3F1]" style={{ color: C.muted }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 2l12 12M14 2L2 14"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: C.subtle }}>Title *</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Crimson Zari Bridal"
                className="px-3 py-2.5 rounded-lg font-sans text-sm outline-none border transition-colors"
                style={{ border: `1.5px solid ${C.border}`, color: C.text, background: C.bg }}
                onFocus={(e) => (e.target.style.borderColor = C.gold)}
                onBlur={(e) => (e.target.style.borderColor = C.border)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: C.subtle }}>Price (₹) *</label>
              <input required type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="24500"
                className="px-3 py-2.5 rounded-lg font-sans text-sm outline-none border transition-colors"
                style={{ border: `1.5px solid ${C.border}`, color: C.text, background: C.bg }}
                onFocus={(e) => (e.target.style.borderColor = C.gold)}
                onBlur={(e) => (e.target.style.borderColor = C.border)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: C.subtle }}>Fabric *</label>
              <input required value={fabric} onChange={(e) => setFabric(e.target.value)} placeholder="Benarasi Silk"
                className="px-3 py-2.5 rounded-lg font-sans text-sm outline-none border transition-colors"
                style={{ border: `1.5px solid ${C.border}`, color: C.text, background: C.bg }}
                onFocus={(e) => (e.target.style.borderColor = C.gold)}
                onBlur={(e) => (e.target.style.borderColor = C.border)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: C.subtle }}>Collection {mode === "add" ? "*" : ""}</label>
              <select value={collectionId} onChange={(e) => setCollectionId(e.target.value)}
                className="px-3 py-2.5 rounded-lg font-sans text-sm outline-none border transition-colors"
                style={{ border: `1.5px solid ${C.border}`, color: collectionId ? C.text : C.subtle, background: C.bg }}
                required={mode === "add"}>
                <option value="">Select collection…</option>
                {collections.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: C.subtle }}>Images {mode === "add" ? "* (min 1)" : "(leave blank to keep existing)"}</label>
            <div
              className="border-2 border-dashed rounded-lg p-4 flex flex-col items-center gap-2 cursor-pointer transition-colors"
              style={{ borderColor: C.border }}
              onClick={() => fileRef.current?.click()}
            >
              {previews.length > 0 ? (
                <div className="flex gap-2 flex-wrap">
                  {previews.slice(0, 4).map((src, i) => (
                    <img key={i} src={src} alt={`Preview ${i + 1}`} className="w-16 h-20 object-cover rounded" />
                  ))}
                  {previews.length > 4 && <div className="w-16 h-20 rounded flex items-center justify-center text-xs font-sans" style={{ background: C.bg, color: C.muted }}>+{previews.length - 4}</div>}
                </div>
              ) : (
                <>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={C.subtle} strokeWidth="1.5" strokeLinecap="round"><path d="M12 16V8M9 11l3-3 3 3"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>
                  <p className="font-sans text-xs" style={{ color: C.subtle }}>Click to upload images</p>
                </>
              )}
              <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={onFileChange} />
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg font-sans text-sm border transition-colors hover:bg-[#F4F3F1]" style={{ borderColor: C.border, color: C.muted }}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-lg font-sans text-sm font-medium transition-opacity" style={{ background: C.text, color: "#fff", opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving…" : mode === "add" ? "Add Saree" : "Save Changes"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

interface CollectionModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

function CollectionModal({ onClose, onSuccess }: CollectionModalProps) {
  const { push } = useToast();
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !file) {
      push({ kind: "error", title: "Missing fields", body: "Name and image are required." });
      return;
    }
    setSaving(true);
    try {
      await createCollection(name.trim(), file);
      push({ kind: "success", title: "Collection created!", body: name.trim() });
      onSuccess();
      onClose();
    } catch (err) {
      push({ kind: "error", title: "Failed", body: (err as Error).message });
    } finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(26,25,23,0.6)", backdropFilter: "blur(4px)" }} onClick={onClose}>
      <motion.div
        className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: C.surface }}
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: C.border }}>
          <h2 className="font-sans font-semibold text-base" style={{ color: C.text }}>Add Collection</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#F4F3F1]" style={{ color: C.muted }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 2l12 12M14 2L2 14"/></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: C.subtle }}>Collection Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Bridal"
              className="px-3 py-2.5 rounded-lg font-sans text-sm outline-none border"
              style={{ border: `1.5px solid ${C.border}`, color: C.text, background: C.bg }}
              onFocus={(e) => (e.target.style.borderColor = C.gold)}
              onBlur={(e) => (e.target.style.borderColor = C.border)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-sans text-[10px] uppercase tracking-[0.2em]" style={{ color: C.subtle }}>Cover Image *</label>
            <div
              className="border-2 border-dashed rounded-lg p-4 flex flex-col items-center gap-2 cursor-pointer"
              style={{ borderColor: C.border }}
              onClick={() => fileRef.current?.click()}
            >
              {preview
                ? <img src={preview} alt="preview" className="w-full h-32 object-cover rounded" />
                : <><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={C.subtle} strokeWidth="1.5" strokeLinecap="round"><path d="M12 16V8M9 11l3-3 3 3"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg><p className="font-sans text-xs" style={{ color: C.subtle }}>Upload image</p></>
              }
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg font-sans text-sm border" style={{ borderColor: C.border, color: C.muted }}>Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-lg font-sans text-sm font-medium" style={{ background: C.text, color: "#fff", opacity: saving ? 0.6 : 1 }}>
              {saving ? "Creating…" : "Create"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

interface DeleteConfirmProps {
  label: string;
  onCancel: () => void;
  onConfirm: () => void;
  loading: boolean;
}

function DeleteConfirm({ label, onCancel, onConfirm, loading }: DeleteConfirmProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(26,25,23,0.6)", backdropFilter: "blur(4px)" }} onClick={onCancel}>
      <motion.div
        className="w-full max-w-sm rounded-2xl p-6 shadow-2xl flex flex-col gap-4"
        style={{ background: C.surface }}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-10 rounded-full flex items-center justify-center mx-auto" style={{ background: C.redLight }}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke={C.red} strokeWidth="1.6" strokeLinecap="round"><path d="M3 6h14M8 6V4h4v2M5 6l1 10a1 1 0 001 1h6a1 1 0 001-1l1-10"/></svg>
        </div>
        <div className="text-center">
          <p className="font-sans font-semibold text-sm mb-1" style={{ color: C.text }}>Delete {label}?</p>
          <p className="font-sans text-xs" style={{ color: C.muted }}>This action cannot be undone. Images will be removed from Cloudinary.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-lg font-sans text-sm border" style={{ borderColor: C.border, color: C.muted }}>Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 py-2.5 rounded-lg font-sans text-sm font-medium" style={{ background: C.red, color: "#fff", opacity: loading ? 0.6 : 1 }}>
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminInventoryPage() {
  const { push } = useToast();
  const [activeTab, setActiveTab] = useState<"sarees" | "collections">("sarees");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sarees, setSarees] = useState<UISaree[]>([]);
  const [collections, setCollections] = useState<ApiCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [sareeModal, setSareeModal] = useState<{ mode: "add" | "edit"; saree?: UISaree } | null>(null);
  const [collectionModal, setCollectionModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: "saree" | "collection"; id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const token = getToken();
  if (!token) { window.location.href = "/admin"; return null; }

  async function loadData() {
    setLoading(true);
    try {
      const [s, c] = await Promise.all([
        getAllSarees({ limit: 200 }),
        getCollections(),
      ]);
      setSarees(s.sarees);
      setCollections(c);
    } catch { /* noop */ }
    finally { setLoading(false); }
  }

  useEffect(() => { void loadData(); }, []);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === "saree") {
        await deleteSaree(deleteTarget.id);
        push({ kind: "success", title: "Saree deleted", body: deleteTarget.name });
      } else {
        await deleteCollection(deleteTarget.id);
        push({ kind: "success", title: "Collection deleted", body: deleteTarget.name });
      }
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      push({ kind: "error", title: "Delete failed", body: (err as Error).message });
    } finally { setDeleting(false); }
  }

  const filteredSarees = sarees.filter((s) =>
    !search || s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.fabric.toLowerCase().includes(search.toLowerCase()) ||
    s.category.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredCollections = collections.filter((c) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen font-sans" style={{ background: C.bg }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* main content */}
      <div className="md:pl-56 flex flex-col min-h-screen">
        {/* topbar */}
        <header className="h-14 flex items-center gap-4 px-5 md:px-6 border-b shrink-0" style={{ background: C.surface, borderColor: C.border }}>
          <button className="md:hidden p-1.5 rounded" style={{ color: C.muted }} onClick={() => setSidebarOpen(true)}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M3 5h14M3 10h14M3 15h14"/></svg>
          </button>
          <div className="flex-1">
            <h1 className="font-sans font-semibold text-sm" style={{ color: C.text }}>Inventory</h1>
            <p className="font-sans text-[11px]" style={{ color: C.subtle }}>Manage sarees and collections</p>
          </div>
          <div className="hidden md:flex items-center gap-2.5 px-3.5 py-2 rounded-lg border" style={{ background: C.bg, borderColor: C.border, width: 220 }}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke={C.subtle} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="7" cy="7" r="5"/><path d="M11 11l3 3"/></svg>
            <input placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent outline-none font-sans text-xs w-full" style={{ color: C.text }} />
          </div>
          <button
            onClick={() => activeTab === "sarees" ? setSareeModal({ mode: "add" }) : setCollectionModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg font-sans text-xs font-medium transition-opacity hover:opacity-85"
            style={{ background: C.text, color: "#fff" }}
          >
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M7 1v12M1 7h12"/></svg>
            Add {activeTab === "sarees" ? "Saree" : "Collection"}
          </button>
        </header>

        <main className="flex-1 p-5 md:p-6">
          {/* tabs */}
          <div className="flex gap-1 mb-6 p-1 rounded-lg w-fit" style={{ background: C.border }}>
            {(["sarees", "collections"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-4 py-1.5 rounded-md font-sans text-xs font-medium capitalize transition-all duration-200"
                style={{
                  background: activeTab === tab ? C.surface : "transparent",
                  color: activeTab === tab ? C.text : C.muted,
                  boxShadow: activeTab === tab ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                }}
              >
                {tab} ({tab === "sarees" ? sarees.length : collections.length})
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse rounded-xl border p-3" style={{ background: C.surface, borderColor: C.border }}>
                  <div className="aspect-[3/4] rounded-lg mb-3" style={{ background: C.bg }} />
                  <div className="h-3 rounded w-3/4 mb-2" style={{ background: C.bg }} />
                  <div className="h-3 rounded w-1/2" style={{ background: C.bg }} />
                </div>
              ))}
            </div>
          ) : activeTab === "sarees" ? (
            <>
              {filteredSarees.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-20">
                  <p className="font-serif text-lg font-light" style={{ color: C.muted }}>No sarees found</p>
                  <button onClick={() => setSareeModal({ mode: "add" })} className="font-sans text-xs uppercase tracking-widest px-5 py-2.5 rounded-lg" style={{ background: C.text, color: "#fff" }}>Add First Saree</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <AnimatePresence>
                    {filteredSarees.map((saree, i) => (
                      <motion.div
                        key={saree.id}
                        className="rounded-xl border overflow-hidden group"
                        style={{ background: C.surface, borderColor: C.border }}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3, delay: i * 0.03 }}
                      >
                        <div className="relative overflow-hidden" style={{ aspectRatio: "3/4" }}>
                          <img src={saree.img} alt={saree.name} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                            <button
                              onClick={() => setSareeModal({ mode: "edit", saree })}
                              className="w-9 h-9 rounded-full flex items-center justify-center"
                              style={{ background: "rgba(250,247,242,0.92)" }}
                              title="Edit"
                            >
                              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke={C.text} strokeWidth="1.5" strokeLinecap="round"><path d="M11.5 2.5l2 2L5 13H3v-2L11.5 2.5z"/></svg>
                            </button>
                            <button
                              onClick={() => setDeleteTarget({ type: "saree", id: saree.id, name: saree.name })}
                              className="w-9 h-9 rounded-full flex items-center justify-center"
                              style={{ background: "rgba(250,247,242,0.92)" }}
                              title="Delete"
                            >
                              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke={C.red} strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M6 4V2h4v2M4 4l1 9a1 1 0 001 1h4a1 1 0 001-1l1-9"/></svg>
                            </button>
                          </div>
                          <span className="absolute top-2 left-2 font-sans text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 rounded-full" style={{ background: C.goldLight, color: C.gold }}>
                            {saree.category}
                          </span>
                        </div>
                        <div className="p-3">
                          <p className="font-sans text-sm font-medium truncate mb-0.5" style={{ color: C.text }}>{saree.name}</p>
                          <div className="flex items-center justify-between">
                            <p className="font-sans text-xs" style={{ color: C.muted }}>{saree.fabric}</p>
                            <p className="font-sans text-xs font-semibold" style={{ color: C.text }}>{saree.price}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </>
          ) : (
            <>
              {filteredCollections.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-20">
                  <p className="font-serif text-lg font-light" style={{ color: C.muted }}>No collections found</p>
                  <button onClick={() => setCollectionModal(true)} className="font-sans text-xs uppercase tracking-widest px-5 py-2.5 rounded-lg" style={{ background: C.text, color: "#fff" }}>Add First Collection</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredCollections.map((col, i) => (
                    <motion.div
                      key={col._id}
                      className="rounded-xl border overflow-hidden group"
                      style={{ background: C.surface, borderColor: C.border }}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                    >
                      <div className="relative overflow-hidden" style={{ aspectRatio: "3/4" }}>
                        <img src={col.image} alt={col.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <button
                            onClick={() => setDeleteTarget({ type: "collection", id: col._id, name: col.name })}
                            className="w-9 h-9 rounded-full flex items-center justify-center"
                            style={{ background: "rgba(250,247,242,0.92)" }}
                            title="Delete"
                          >
                            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke={C.red} strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M6 4V2h4v2M4 4l1 9a1 1 0 001 1h4a1 1 0 001-1l1-9"/></svg>
                          </button>
                        </div>
                      </div>
                      <div className="p-3">
                        <p className="font-sans text-sm font-medium" style={{ color: C.text }}>{col.name}</p>
                        <p className="font-sans text-xs" style={{ color: C.muted }}>
                          {sarees.filter((s) => s.category === col.name).length} sarees
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* modals */}
      <AnimatePresence>
        {sareeModal && (
          <SareeModal
            mode={sareeModal.mode}
            saree={sareeModal.saree}
            collections={collections}
            onClose={() => setSareeModal(null)}
            onSuccess={loadData}
          />
        )}
        {collectionModal && (
          <CollectionModal
            onClose={() => setCollectionModal(false)}
            onSuccess={loadData}
          />
        )}
        {deleteTarget && (
          <DeleteConfirm
            label={deleteTarget.name}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
            loading={deleting}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
