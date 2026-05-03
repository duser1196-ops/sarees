/* ─────────────────────────────────────────────────────────
   API service layer — all calls go through /api (proxy-routed
   to the API Server artifact).
   ───────────────────────────────────────────────────────── */

const API = "/api";

// ─── ADMIN token helpers ───────────────────────────────────
export const TOKEN_KEY = "ananya_admin_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

// ─── CUSTOMER token helpers ────────────────────────────────
export const CUSTOMER_TOKEN_KEY = "ananya_customer_token";

export function getCustomerToken(): string | null {
  return localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

// ─── low-level fetch ──────────────────────────────────────
async function req<T>(path: string, options: RequestInit = {}, useCustomerToken = false): Promise<T> {
  const adminToken    = getToken();
  const customerToken = getCustomerToken();
  const token         = useCustomerToken ? customerToken : (adminToken ?? customerToken);

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res  = await fetch(`${API}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error((data as { message?: string }).message ?? `HTTP ${res.status}`);
  }
  return data as T;
}

// ─── shared response envelope ─────────────────────────────
interface Envelope<T> {
  status: string;
  data: T;
  total?: number;
  pages?: number;
  count?: number;
}

// ─── API-level types ──────────────────────────────────────
export interface ApiCollection {
  _id: string;
  name: string;
  image: string;
  createdAt: string;
}

export interface ApiSaree {
  _id: string;
  title: string;
  description: string;
  price: number;
  fabric: string;
  color: string;
  occasion: string;
  stock: number;
  tags: string[];
  images: string[];
  collection: ApiCollection | string;
  createdAt: string;
}

export interface ApiHomepage {
  _id?: string;
  heroImages: string[];
  featuredCollections: Array<{ collectionId: string; label: string; image: string }>;
  banners: Array<{ title: string; subtitle: string; image: string; ctaText: string; ctaLink: string }>;
}

export interface AdminInfo {
  id: string;
  email: string;
}

export interface CustomerInfo {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
}

// ─── UI-level saree ────────────────────────────────────────
export interface UISaree {
  id: string;
  name: string;
  price: string;
  priceNum: number;
  fabric: string;
  color: string;
  occasion: string;
  stock: number;
  img: string;
  images: string[];
  category: string;
  size: "tall" | "square" | "wide";
  description: string;
  origin: string;
  weaveTime: string;
  care: string[];
  tags: string[];
}

// ─── normalizer ───────────────────────────────────────────
const INR = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const FALLBACK_IMG = "/images/bridal.png";

export function normalizeSaree(raw: ApiSaree): UISaree {
  const col =
    typeof raw.collection === "object" && raw.collection !== null
      ? raw.collection
      : null;
  const category = col?.name ?? "Collection";

  return {
    id:          raw._id,
    name:        raw.title,
    price:       INR(raw.price),
    priceNum:    raw.price,
    fabric:      raw.fabric,
    color:       raw.color  ?? "",
    occasion:    raw.occasion ?? "",
    stock:       raw.stock  ?? 1,
    img:         raw.images[0] ?? FALLBACK_IMG,
    images:      raw.images.length ? raw.images : [FALLBACK_IMG],
    category,
    size:        "tall",
    description: raw.description ||
      `A beautiful ${raw.fabric} saree from our ${category} collection. Each piece is crafted with care by our master weavers in Varanasi, representing centuries of textile tradition.`,
    origin:      "Varanasi, Uttar Pradesh",
    weaveTime:   "4–6 weeks",
    care: [
      "Dry clean only",
      "Store folded in muslin cloth",
      "Avoid direct sunlight",
      "Do not wring or twist",
    ],
    tags: raw.tags?.length ? raw.tags : [raw.fabric, category].filter(Boolean),
  };
}

// ─── AUTH (admin) ──────────────────────────────────────────
export async function loginAdmin(email: string, password: string): Promise<{ token: string; admin: AdminInfo }> {
  const res = await req<{ status: string; token: string; admin: AdminInfo }>(
    "/auth/login", { method: "POST", body: JSON.stringify({ email, password }) },
  );
  return { token: res.token, admin: res.admin };
}

export async function getAdminMe(): Promise<AdminInfo> {
  const res = await req<{ status: string; admin: AdminInfo }>("/auth/me");
  return res.admin;
}

// ─── AUTH (customer) ───────────────────────────────────────
export async function customerSignup(data: { name: string; email: string; password: string; phone?: string }): Promise<{ token: string; customer: CustomerInfo }> {
  const res = await req<{ status: string; token: string; customer: CustomerInfo }>(
    "/customers/signup", { method: "POST", body: JSON.stringify(data) },
  );
  return { token: res.token, customer: res.customer };
}

export async function customerLogin(email: string, password: string): Promise<{ token: string; customer: CustomerInfo }> {
  const res = await req<{ status: string; token: string; customer: CustomerInfo }>(
    "/customers/login", { method: "POST", body: JSON.stringify({ email, password }) },
  );
  return { token: res.token, customer: res.customer };
}

export async function getCustomerMe(): Promise<CustomerInfo> {
  const res = await req<{ status: string; customer: CustomerInfo }>("/customers/me", {}, true);
  return res.customer;
}

export async function updateCustomerMe(data: Partial<CustomerInfo>): Promise<CustomerInfo> {
  const res = await req<{ status: string; customer: CustomerInfo }>(
    "/customers/me", { method: "PUT", body: JSON.stringify(data) }, true,
  );
  return res.customer;
}

export async function forgotPassword(email: string): Promise<{ message: string; devResetUrl?: string }> {
  const res = await req<{ status: string; message: string; devResetUrl?: string }>(
    "/customers/forgot-password", { method: "POST", body: JSON.stringify({ email }) },
  );
  return { message: res.message, devResetUrl: res.devResetUrl };
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await req("/customers/reset-password", { method: "POST", body: JSON.stringify({ token, password }) });
}

export async function getAllCustomers(params?: { page?: number; limit?: number }): Promise<{ customers: CustomerInfo[]; total: number; pages: number }> {
  const p = new URLSearchParams();
  if (params?.page)  p.set("page",  String(params.page));
  if (params?.limit) p.set("limit", String(params.limit));
  const qs  = p.toString();
  const res = await req<{ status: string; data: CustomerInfo[]; total: number; pages: number }>(`/customers${qs ? `?${qs}` : ""}`);
  return { customers: res.data, total: res.total, pages: res.pages };
}

// ─── COLLECTIONS ──────────────────────────────────────────
export async function getCollections(): Promise<ApiCollection[]> {
  const res = await req<Envelope<ApiCollection[]>>("/collections");
  return res.data;
}

export async function createCollection(name: string, image: File): Promise<ApiCollection> {
  const form = new FormData();
  form.append("name", name);
  form.append("image", image);
  const res = await req<Envelope<ApiCollection>>("/collections", { method: "POST", body: form });
  return res.data;
}

export async function updateCollection(id: string, patch: { name?: string; image?: File }): Promise<ApiCollection> {
  const form = new FormData();
  if (patch.name)  form.append("name", patch.name);
  if (patch.image) form.append("image", patch.image);
  const res = await req<Envelope<ApiCollection>>(`/collections/${id}`, { method: "PUT", body: form });
  return res.data;
}

export async function deleteCollection(id: string): Promise<void> {
  await req(`/collections/${id}`, { method: "DELETE" });
}

// ─── SAREES ───────────────────────────────────────────────
export interface SareeFilters {
  collection?: string;
  fabric?: string;
  color?: string;
  occasion?: string;
  sort?: "newest" | "price-asc" | "price-desc" | "oldest";
  inStock?: boolean;
  page?: number;
  limit?: number;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
}

export async function getAllSarees(
  filters: SareeFilters = {},
): Promise<{ sarees: UISaree[]; total: number; pages: number }> {
  const p = new URLSearchParams();
  if (filters.collection) p.set("collection", filters.collection);
  if (filters.fabric)     p.set("fabric",     filters.fabric);
  if (filters.color)      p.set("color",      filters.color);
  if (filters.occasion)   p.set("occasion",   filters.occasion);
  if (filters.sort)       p.set("sort",       filters.sort);
  if (filters.inStock)    p.set("inStock",    "true");
  if (filters.page)       p.set("page",       String(filters.page));
  if (filters.limit)      p.set("limit",      String(filters.limit));
  if (filters.q)          p.set("q",          filters.q);
  if (filters.minPrice !== undefined) p.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) p.set("maxPrice", String(filters.maxPrice));
  const qs = p.toString();

  const res = await req<{ status: string; data: ApiSaree[]; total: number; pages: number }>(
    `/sarees${qs ? `?${qs}` : ""}`,
  );
  return { sarees: res.data.map(normalizeSaree), total: res.total, pages: res.pages };
}

export async function getSareeById(id: string): Promise<UISaree> {
  const res = await req<Envelope<ApiSaree>>(`/sarees/${id}`);
  return normalizeSaree(res.data);
}

export async function createSaree(data: {
  title: string; description?: string; price: number; fabric: string; color?: string;
  occasion?: string; stock?: number; tags?: string[]; collection: string; images: File[];
}): Promise<UISaree> {
  const form = new FormData();
  form.append("title",      data.title);
  form.append("price",      String(data.price));
  form.append("fabric",     data.fabric);
  form.append("collection", data.collection);
  if (data.description) form.append("description", data.description);
  if (data.color)       form.append("color",       data.color);
  if (data.occasion)    form.append("occasion",    data.occasion);
  if (data.stock !== undefined) form.append("stock", String(data.stock));
  if (data.tags?.length)  form.append("tags", data.tags.join(","));
  data.images.forEach((f) => form.append("images", f));
  const res = await req<Envelope<ApiSaree>>("/sarees", { method: "POST", body: form });
  return normalizeSaree(res.data);
}

export async function updateSaree(
  id: string,
  data: { title?: string; description?: string; price?: number; fabric?: string; color?: string;
          occasion?: string; stock?: number; tags?: string[]; collection?: string; images?: File[] },
): Promise<UISaree> {
  const form = new FormData();
  if (data.title !== undefined)   form.append("title",       data.title);
  if (data.price !== undefined)   form.append("price",       String(data.price));
  if (data.fabric)                form.append("fabric",      data.fabric);
  if (data.description !== undefined) form.append("description", data.description);
  if (data.color !== undefined)   form.append("color",       data.color);
  if (data.occasion !== undefined) form.append("occasion",   data.occasion);
  if (data.stock !== undefined)   form.append("stock",       String(data.stock));
  if (data.tags)                  form.append("tags",        data.tags.join(","));
  if (data.collection)            form.append("collection",  data.collection);
  data.images?.forEach((f) => form.append("images", f));
  const res = await req<Envelope<ApiSaree>>(`/sarees/${id}`, { method: "PUT", body: form });
  return normalizeSaree(res.data);
}

export async function deleteSaree(id: string): Promise<void> {
  await req(`/sarees/${id}`, { method: "DELETE" });
}

// ─── ANALYTICS ────────────────────────────────────────────
export interface MonthlyUpload { month: string; count: number; revenue?: number; }

export interface AnalyticsData {
  totalSarees: number;
  totalCollections: number;
  totalCustomers: number;
  enquiriesCount: number;
  totalOrders: number;
  totalRevenue: number;
  recentSarees: ApiSaree[];
  monthlySareeUploads: MonthlyUpload[];
}

export async function getAnalytics(): Promise<AnalyticsData> {
  const res = await req<Envelope<AnalyticsData>>("/analytics");
  return res.data;
}

// ─── ENQUIRIES ────────────────────────────────────────────
export interface ApiEnquiry {
  _id: string;
  sareeId: string | null;
  sareeTitle: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  message: string;
  status: "new" | "contacted" | "closed";
  createdAt: string;
}

export async function postEnquiry(data: {
  sareeId?: string; sareeTitle?: string; customerName?: string;
  customerPhone?: string; customerEmail?: string; message?: string;
}): Promise<void> {
  await req("/enquiry", { method: "POST", body: JSON.stringify(data) });
}

export async function getEnquiries(params?: { status?: string; page?: number; limit?: number }): Promise<{ enquiries: ApiEnquiry[]; total: number; pages: number }> {
  const p = new URLSearchParams();
  if (params?.status) p.set("status", params.status);
  if (params?.page)   p.set("page",   String(params.page));
  if (params?.limit)  p.set("limit",  String(params.limit));
  const qs  = p.toString();
  const res = await req<{ status: string; data: ApiEnquiry[]; total: number; pages: number }>(
    `/enquiry${qs ? `?${qs}` : ""}`,
  );
  return { enquiries: res.data, total: res.total, pages: res.pages };
}

export async function updateEnquiryStatus(id: string, status: "new" | "contacted" | "closed"): Promise<ApiEnquiry> {
  const res = await req<Envelope<ApiEnquiry>>(`/enquiry/${id}/status`, {
    method: "PATCH", body: JSON.stringify({ status }),
  });
  return res.data;
}

// ─── ORDERS ───────────────────────────────────────────────
export interface OrderItem {
  sareeId: string;
  title:   string;
  price:   number;
  qty:     number;
  img:     string;
}

export interface ShippingAddress {
  name:    string;
  phone:   string;
  line1:   string;
  city:    string;
  state:   string;
  pincode: string;
}

export interface ApiOrder {
  _id: string;
  customerName:  string;
  customerEmail: string;
  customerPhone: string;
  items: { title: string; price: number; qty: number; img: string }[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  total:    number;
  paymentStatus: "pending" | "paid" | "failed" | "refunded" | "cod";
  orderStatus:   "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  notes: string;
  createdAt: string;
}

export async function createOrder(data: {
  customerName:    string;
  customerEmail:   string;
  customerPhone:   string;
  items:           OrderItem[];
  shippingAddress: ShippingAddress;
  razorpayOrderId?:   string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paymentMode?: "razorpay" | "cod";
}): Promise<ApiOrder> {
  const res = await req<{ status: string; data: ApiOrder }>(
    "/orders", { method: "POST", body: JSON.stringify(data) }, true,
  );
  return res.data;
}

export async function getMyOrders(): Promise<ApiOrder[]> {
  const res = await req<{ status: string; data: ApiOrder[] }>("/orders/my", {}, true);
  return res.data;
}

export async function getOrderById(id: string): Promise<ApiOrder> {
  const res = await req<{ status: string; data: ApiOrder }>(`/orders/${id}`, {}, true);
  return res.data;
}

export async function getAllOrders(params?: { orderStatus?: string; page?: number; limit?: number }): Promise<{ orders: ApiOrder[]; total: number; pages: number }> {
  const p = new URLSearchParams();
  if (params?.orderStatus) p.set("orderStatus", params.orderStatus);
  if (params?.page)  p.set("page",  String(params.page));
  if (params?.limit) p.set("limit", String(params.limit));
  const qs  = p.toString();
  const res = await req<{ status: string; data: ApiOrder[]; total: number; pages: number }>(
    `/orders${qs ? `?${qs}` : ""}`,
  );
  return { orders: res.data, total: res.total, pages: res.pages };
}

export async function updateOrderStatus(id: string, orderStatus: string): Promise<ApiOrder> {
  const res = await req<{ status: string; data: ApiOrder }>(
    `/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ orderStatus }) },
  );
  return res.data;
}

// ─── PAYMENT ──────────────────────────────────────────────
export interface RazorpayConfig { enabled: boolean; keyId: string | null; }

export async function getPaymentConfig(): Promise<RazorpayConfig> {
  const res = await req<{ status: string; enabled: boolean; keyId: string | null }>("/payment/config");
  return { enabled: res.enabled, keyId: res.keyId };
}

export async function createRazorpayOrder(amount: number): Promise<{ razorpayOrderId: string; amount: number; currency: string; keyId: string }> {
  const res = await req<{ status: string; razorpayOrderId: string; amount: number; currency: string; keyId: string }>(
    "/payment/create-order", { method: "POST", body: JSON.stringify({ amount }) },
  );
  return res;
}

export async function verifyRazorpayPayment(data: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<{ verified: boolean; razorpay_payment_id: string }> {
  const res = await req<{ status: string; verified: boolean; razorpay_payment_id: string }>(
    "/payment/verify", { method: "POST", body: JSON.stringify(data) },
  );
  return res;
}

// ─── HOMEPAGE ─────────────────────────────────────────────
export async function getHomepage(): Promise<ApiHomepage> {
  const res = await req<Envelope<ApiHomepage>>("/homepage");
  return res.data;
}

export async function updateHomepage(data: {
  heroImages?: string[];
  featuredCollections?: ApiHomepage["featuredCollections"];
  banners?: ApiHomepage["banners"];
}): Promise<ApiHomepage> {
  const res = await req<Envelope<ApiHomepage>>("/homepage", {
    method: "PUT", body: JSON.stringify(data),
  });
  return res.data;
}
