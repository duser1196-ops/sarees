import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useCart } from "@/contexts/CartContext";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import { createOrder, createRazorpayOrder, verifyRazorpayPayment, getPaymentConfig } from "@/services/api";

const G = { bg: "#FAF7F2", gold: "#B8973E", charcoal: "#2C2A26", muted: "#7A7060", border: "rgba(184,151,62,0.18)", red: "#C53030" };
const INR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

declare global {
  interface Window {
    Razorpay: new (opts: Record<string, unknown>) => { open(): void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script  = document.createElement("script");
    script.src    = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror= () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { items, total, count, clear } = useCart();
  const { customer }   = useCustomerAuth();
  const [, navigate]   = useLocation();

  const [name,    setName]    = useState(customer?.name    ?? "");
  const [email,   setEmail]   = useState(customer?.email   ?? "");
  const [phone,   setPhone]   = useState(customer?.phone   ?? "");
  const [line1,   setLine1]   = useState(customer?.address?.line1   ?? "");
  const [city,    setCity]    = useState(customer?.address?.city    ?? "");
  const [state,   setState]   = useState(customer?.address?.state   ?? "");
  const [pincode, setPincode] = useState(customer?.address?.pincode ?? "");
  const [payMode, setPayMode] = useState<"razorpay" | "cod">("razorpay");
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPaymentConfig().then((cfg) => {
      setRazorpayEnabled(cfg.enabled);
      if (!cfg.enabled) setPayMode("cod");
    }).catch(() => setPayMode("cod"));
  }, []);

  useEffect(() => {
    if (items.length === 0) navigate("/cart");
  }, [items.length, navigate]);

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);

    const orderPayload = {
      customerName:  name,
      customerEmail: email,
      customerPhone: phone,
      items: items.map((it) => ({ sareeId: it.id, title: it.name, price: it.priceNum, qty: it.qty, img: it.img })),
      shippingAddress: { name, phone, line1, city, state, pincode },
    };

    try {
      if (payMode === "razorpay") {
        const loaded = await loadRazorpayScript();
        if (!loaded) throw new Error("Could not load payment gateway. Please try COD.");
        const rpOrder = await createRazorpayOrder(total);

        await new Promise<void>((resolve, reject) => {
          const rzp = new window.Razorpay({
            key:        rpOrder.keyId,
            amount:     rpOrder.amount,
            currency:   rpOrder.currency,
            order_id:   rpOrder.razorpayOrderId,
            name:       "Ananya — The House of Sarees",
            description:`Order of ${count} item${count > 1 ? "s" : ""}`,
            prefill: { name, email, contact: phone },
            theme:   { color: G.gold },
            handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
              try {
                await verifyRazorpayPayment({
                  razorpay_order_id:   response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature:  response.razorpay_signature,
                });
                const order = await createOrder({
                  ...orderPayload,
                  razorpayOrderId:   response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                  paymentMode: "razorpay",
                });
                clear();
                navigate(`/order-confirmation?orderId=${order._id}&status=success`);
                resolve();
              } catch (err) { reject(err); }
            },
            modal: { ondismiss: () => reject(new Error("Payment cancelled.")) },
          });
          rzp.open();
        });
      } else {
        const order = await createOrder({ ...orderPayload, paymentMode: "cod" });
        clear();
        navigate(`/order-confirmation?orderId=${order._id}&status=cod`);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }

  function Field({ label, value, onChange, type = "text", required = true, placeholder }: {
    label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; placeholder?: string;
  }) {
    return (
      <div>
        <label className="block text-[11px] uppercase tracking-[0.18em] mb-1.5" style={{ color: G.muted }}>{label}</label>
        <input
          type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder}
          className="w-full px-3 py-2.5 text-sm border outline-none transition-colors"
          style={{ borderColor: G.border, color: G.charcoal, background: "transparent" }}
          onFocus={(e) => (e.target.style.borderColor = G.gold)}
          onBlur={(e)  => (e.target.style.borderColor = G.border)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans" style={{ background: G.bg }}>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: G.bg, borderColor: G.border, paddingBlock: "1rem" }}>
        <div className="container mx-auto px-5 md:px-10 flex items-center justify-between">
          <Link href="/cart" className="text-[11px] uppercase tracking-[0.22em] flex items-center gap-1.5 hover:opacity-60 transition-opacity" style={{ color: G.muted }}>
            <svg width="14" height="10" viewBox="0 0 14 10" fill="none"><path d="M5 1L1 5L5 9M1 5H13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Cart
          </Link>
          <Link href="/" className="font-serif text-2xl tracking-[0.28em] hover:opacity-60 transition-opacity" style={{ color: G.charcoal }}>ANANYA</Link>
          <div className="text-[11px] uppercase tracking-[0.22em]" style={{ color: G.muted }}>Secure Checkout</div>
        </div>
      </nav>

      <div className="pt-24 pb-20 px-5 md:px-10">
        <div className="container mx-auto max-w-5xl">
          <motion.h1 className="font-serif text-3xl font-light mb-8 text-center" style={{ color: G.charcoal }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            Checkout
          </motion.h1>

          <form onSubmit={handlePlaceOrder}>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* left — address form */}
              <div className="lg:col-span-3 flex flex-col gap-6">
                {error && <div className="px-4 py-3 text-sm rounded border" style={{ background: "#FFF5F5", borderColor: "#FED7D7", color: G.red }}>{error}</div>}

                {/* contact */}
                <div className="bg-white border p-5 md:p-6" style={{ borderColor: G.border }}>
                  <h2 className="font-serif text-lg font-light mb-5" style={{ color: G.charcoal }}>Contact Information</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Full Name"  value={name}  onChange={setName}  placeholder="Priya Sharma" />
                    <Field label="Phone"      type="tel" value={phone} onChange={setPhone}  placeholder="+91 98765 43210" />
                    <div className="sm:col-span-2">
                      <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                    </div>
                  </div>
                </div>

                {/* shipping */}
                <div className="bg-white border p-5 md:p-6" style={{ borderColor: G.border }}>
                  <h2 className="font-serif text-lg font-light mb-5" style={{ color: G.charcoal }}>Shipping Address</h2>
                  <div className="flex flex-col gap-4">
                    <Field label="Address Line 1" value={line1}   onChange={setLine1}   placeholder="House / Flat / Street" />
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="City"    value={city}    onChange={setCity}    placeholder="Mumbai" />
                      <Field label="State"   value={state}   onChange={setState}   placeholder="Maharashtra" />
                    </div>
                    <Field label="Pincode" value={pincode} onChange={setPincode} placeholder="400001" />
                  </div>
                </div>

                {/* payment */}
                <div className="bg-white border p-5 md:p-6" style={{ borderColor: G.border }}>
                  <h2 className="font-serif text-lg font-light mb-5" style={{ color: G.charcoal }}>Payment Method</h2>
                  <div className="flex flex-col gap-3">
                    {razorpayEnabled && (
                      <label className="flex items-center gap-3 p-3 border cursor-pointer transition-all" style={{ borderColor: payMode === "razorpay" ? G.gold : G.border, background: payMode === "razorpay" ? `${G.gold}08` : "transparent" }}>
                        <input type="radio" name="pay" value="razorpay" checked={payMode === "razorpay"} onChange={() => setPayMode("razorpay")} />
                        <div>
                          <p className="font-sans text-sm font-medium" style={{ color: G.charcoal }}>Pay Online (Razorpay)</p>
                          <p className="font-sans text-[11px]" style={{ color: G.muted }}>Credit/Debit card, UPI, Net Banking, Wallets</p>
                        </div>
                      </label>
                    )}
                    <label className="flex items-center gap-3 p-3 border cursor-pointer transition-all" style={{ borderColor: payMode === "cod" ? G.gold : G.border, background: payMode === "cod" ? `${G.gold}08` : "transparent" }}>
                      <input type="radio" name="pay" value="cod" checked={payMode === "cod"} onChange={() => setPayMode("cod")} />
                      <div>
                        <p className="font-sans text-sm font-medium" style={{ color: G.charcoal }}>Cash on Delivery</p>
                        <p className="font-sans text-[11px]" style={{ color: G.muted }}>Pay when your order arrives</p>
                      </div>
                    </label>
                    {!razorpayEnabled && (
                      <p className="text-[11px] px-1" style={{ color: G.muted }}>Online payment is not yet configured. Only COD is available.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* right — summary */}
              <div className="lg:col-span-2">
                <div className="sticky top-28 bg-white border p-5" style={{ borderColor: G.border }}>
                  <h2 className="font-serif text-lg font-light mb-4" style={{ color: G.charcoal }}>Order Summary</h2>
                  <div className="flex flex-col gap-2 pb-4 border-b" style={{ borderColor: G.border }}>
                    {items.map((item) => (
                      <div key={item.id} className="flex gap-3 items-center">
                        <img src={item.img} alt={item.name} className="w-12 h-16 object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-light truncate" style={{ color: G.charcoal }}>{item.name}</p>
                          <p className="text-[11px]" style={{ color: G.muted }}>Qty: {item.qty}</p>
                        </div>
                        <span className="text-sm shrink-0" style={{ color: G.charcoal }}>{INR(item.priceNum * item.qty)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between py-3 border-b text-sm" style={{ borderColor: G.border }}>
                    <span style={{ color: G.muted }}>Subtotal</span>
                    <span style={{ color: G.charcoal }}>{INR(total)}</span>
                  </div>
                  <div className="flex justify-between py-3 border-b text-sm" style={{ borderColor: G.border }}>
                    <span style={{ color: G.muted }}>Shipping</span>
                    <span style={{ color: "#2D6A4F" }}>Free</span>
                  </div>
                  <div className="flex justify-between py-4">
                    <span className="font-serif text-base" style={{ color: G.charcoal }}>Total</span>
                    <span className="font-serif text-lg" style={{ color: G.charcoal }}>{INR(total)}</span>
                  </div>
                  <button
                    type="submit" disabled={loading}
                    className="w-full py-4 font-sans text-xs uppercase tracking-[0.22em] text-white transition-all"
                    style={{ background: loading ? G.muted : G.charcoal, opacity: loading ? 0.7 : 1 }}
                  >
                    {loading ? "Processing…" : payMode === "cod" ? "Place Order (COD)" : `Pay ${INR(total)}`}
                  </button>
                  <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px]" style={{ color: G.muted }}>
                    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="1" y="4" width="14" height="11" rx="1.5"/><path d="M5 4V3a3 3 0 016 0v1"/></svg>
                    Secure & encrypted checkout
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
