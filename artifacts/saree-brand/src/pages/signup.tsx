import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { customerSignup } from "@/services/api";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";

const G = { bg: "#FAF7F2", gold: "#B8973E", charcoal: "#2C2A26", muted: "#7A7060", border: "rgba(184,151,62,0.2)", red: "#C53030" };

export default function SignupPage() {
  const [name, setName]           = useState("");
  const [email, setEmail]         = useState("");
  const [phone, setPhone]         = useState("");
  const [password, setPassword]   = useState("");
  const [confirm, setConfirm]     = useState("");
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);
  const { login, isAuthenticated } = useCustomerAuth();
  const [, navigate]               = useLocation();

  useEffect(() => { if (isAuthenticated) navigate("/user-dashboard"); }, [isAuthenticated, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (password.length < 8)  { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      const { token, customer } = await customerSignup({ name, email, password, phone });
      login(token, customer);
      navigate("/user-dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function Field({ label, type = "text", value, onChange, placeholder, autoComplete }: {
    label: string; type?: string; value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string;
  }) {
    return (
      <div>
        <label className="block text-[11px] uppercase tracking-[0.2em] mb-1.5" style={{ color: G.muted }}>{label}</label>
        <input
          type={type} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} placeholder={placeholder}
          className="w-full px-4 py-3 text-sm border outline-none transition-colors"
          style={{ borderColor: G.border, color: G.charcoal, background: "transparent" }}
          onFocus={(e) => (e.target.style.borderColor = G.gold)}
          onBlur={(e)  => (e.target.style.borderColor = G.border)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-12 font-sans" style={{ background: G.bg }}>
      <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Link href="/" className="block text-center font-serif text-3xl tracking-[0.28em] mb-10 hover:opacity-60 transition-opacity" style={{ color: G.charcoal }}>
          ANANYA
        </Link>

        <div className="bg-white p-8 md:p-10 border" style={{ borderColor: G.border }}>
          <h1 className="font-serif text-2xl font-light mb-1" style={{ color: G.charcoal }}>Create your account</h1>
          <p className="font-sans text-sm mb-8" style={{ color: G.muted }}>Join Ananya and discover heirloom silks</p>

          {error && (
            <div className="mb-5 px-4 py-3 text-sm rounded border" style={{ background: "#FFF5F5", borderColor: "#FED7D7", color: G.red }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field label="Full Name"     value={name}     onChange={setName}     placeholder="Priya Sharma"      autoComplete="name" />
            <Field label="Email"         type="email"     value={email}    onChange={setEmail}    placeholder="you@example.com"   autoComplete="email" />
            <Field label="Phone (optional)" type="tel"   value={phone}    onChange={setPhone}    placeholder="+91 98765 43210"   autoComplete="tel" />
            <Field label="Password"      type="password"  value={password} onChange={setPassword} placeholder="Min. 8 characters"  autoComplete="new-password" />
            <Field label="Confirm Password" type="password" value={confirm} onChange={setConfirm} placeholder="Re-enter password"   autoComplete="new-password" />

            <button
              type="submit" disabled={loading}
              className="w-full py-3.5 mt-1 font-sans text-xs uppercase tracking-[0.25em] font-medium transition-all duration-300"
              style={{ background: loading ? G.muted : G.charcoal, color: "#fff", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: G.muted }}>
            Already have an account?{" "}
            <Link href="/login" className="font-medium hover:underline" style={{ color: G.gold }}>Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
