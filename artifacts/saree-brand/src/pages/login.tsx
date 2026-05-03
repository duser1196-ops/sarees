import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { customerLogin } from "@/services/api";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";

const G = { bg: "#FAF7F2", gold: "#B8973E", charcoal: "#2C2A26", muted: "#7A7060", border: "rgba(184,151,62,0.2)", red: "#C53030" };

export default function LoginPage() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const { login, isAuthenticated } = useCustomerAuth();
  const [, navigate]             = useLocation();

  useEffect(() => { if (isAuthenticated) navigate("/user-dashboard"); }, [isAuthenticated, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, customer } = await customerLogin(email, password);
      login(token, customer);
      navigate("/user-dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 font-sans" style={{ background: G.bg }}>
      <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        {/* brand */}
        <Link href="/" className="block text-center font-serif text-3xl tracking-[0.28em] mb-10 hover:opacity-60 transition-opacity" style={{ color: G.charcoal }}>
          ANANYA
        </Link>

        <div className="bg-white p-8 md:p-10 border" style={{ borderColor: G.border }}>
          <h1 className="font-serif text-2xl font-light mb-1" style={{ color: G.charcoal }}>Welcome back</h1>
          <p className="font-sans text-sm mb-8" style={{ color: G.muted }}>Sign in to your Ananya account</p>

          {error && (
            <div className="mb-5 px-4 py-3 text-sm rounded border" style={{ background: "#FFF5F5", borderColor: "#FED7D7", color: G.red }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.2em] mb-1.5" style={{ color: G.muted }}>Email</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email"
                className="w-full px-4 py-3 text-sm border outline-none transition-colors"
                style={{ borderColor: G.border, color: G.charcoal, background: "transparent" }}
                onFocus={(e) => (e.target.style.borderColor = G.gold)}
                onBlur={(e)  => (e.target.style.borderColor = G.border)}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] uppercase tracking-[0.2em]" style={{ color: G.muted }}>Password</label>
                <Link href="/forgot-password" className="text-[11px] hover:underline" style={{ color: G.gold }}>Forgot password?</Link>
              </div>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password"
                className="w-full px-4 py-3 text-sm border outline-none transition-colors"
                style={{ borderColor: G.border, color: G.charcoal, background: "transparent" }}
                onFocus={(e) => (e.target.style.borderColor = G.gold)}
                onBlur={(e)  => (e.target.style.borderColor = G.border)}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-3.5 font-sans text-xs uppercase tracking-[0.25em] font-medium transition-all duration-300"
              style={{ background: loading ? G.muted : G.charcoal, color: "#fff", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: G.muted }}>
            Don't have an account?{" "}
            <Link href="/signup" className="font-medium hover:underline" style={{ color: G.gold }}>Create one</Link>
          </p>
        </div>

        <p className="mt-6 text-center text-[11px]" style={{ color: G.muted }}>
          Are you the store owner?{" "}
          <Link href="/admin" className="hover:underline" style={{ color: G.gold }}>Admin login →</Link>
        </p>
      </motion.div>
    </div>
  );
}
