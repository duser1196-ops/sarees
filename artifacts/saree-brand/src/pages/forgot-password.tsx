import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { forgotPassword, resetPassword } from "@/services/api";

const G = { bg: "#FAF7F2", gold: "#B8973E", charcoal: "#2C2A26", muted: "#7A7060", border: "rgba(184,151,62,0.2)", red: "#C53030", green: "#2D6A4F" };

export default function ForgotPasswordPage() {
  const searchParams = new URLSearchParams(window.location.search);
  const tokenFromUrl = searchParams.get("token");

  const [email, setEmail]       = useState("");
  const [token, setToken]       = useState(tokenFromUrl ?? "");
  const [newPass, setNewPass]   = useState("");
  const [confirm, setConfirm]   = useState("");
  const [loading, setLoading]   = useState(false);
  const [message, setMessage]   = useState("");
  const [error, setError]       = useState("");
  const [devUrl, setDevUrl]     = useState("");
  const [done, setDone]         = useState(false);

  const isReset = !!(tokenFromUrl || token);

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setMessage("");
    setLoading(true);
    try {
      const res = await forgotPassword(email);
      setMessage(res.message);
      if (res.devResetUrl) setDevUrl(res.devResetUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally { setLoading(false); }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (newPass !== confirm)  { setError("Passwords do not match."); return; }
    if (newPass.length < 8)   { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      await resetPassword(token, newPass);
      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Reset failed. The link may have expired.");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-12 font-sans" style={{ background: G.bg }}>
      <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Link href="/" className="block text-center font-serif text-3xl tracking-[0.28em] mb-10 hover:opacity-60 transition-opacity" style={{ color: G.charcoal }}>
          ANANYA
        </Link>

        <div className="bg-white p-8 md:p-10 border" style={{ borderColor: G.border }}>
          {done ? (
            <div className="text-center">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-5" style={{ background: "#E8F5E9" }}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={G.green} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10l5 5 9-9"/></svg>
              </div>
              <h2 className="font-serif text-xl mb-2" style={{ color: G.charcoal }}>Password reset!</h2>
              <p className="text-sm mb-6" style={{ color: G.muted }}>You can now sign in with your new password.</p>
              <Link href="/login" className="inline-block px-6 py-3 font-sans text-xs uppercase tracking-widest text-white transition-colors" style={{ background: G.charcoal }}>
                Sign In
              </Link>
            </div>
          ) : isReset ? (
            <>
              <h1 className="font-serif text-2xl font-light mb-1" style={{ color: G.charcoal }}>Reset password</h1>
              <p className="text-sm mb-8" style={{ color: G.muted }}>Enter your new password below.</p>
              {error && <div className="mb-4 px-4 py-3 text-sm rounded border" style={{ background: "#FFF5F5", borderColor: "#FED7D7", color: G.red }}>{error}</div>}
              {!tokenFromUrl && (
                <div className="mb-4">
                  <label className="block text-[11px] uppercase tracking-[0.2em] mb-1.5" style={{ color: G.muted }}>Reset Token</label>
                  <input type="text" value={token} onChange={(e) => setToken(e.target.value)} className="w-full px-4 py-3 text-sm border outline-none" style={{ borderColor: G.border }} placeholder="Paste your reset token" />
                </div>
              )}
              <form onSubmit={handleReset} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] mb-1.5" style={{ color: G.muted }}>New Password</label>
                  <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} required className="w-full px-4 py-3 text-sm border outline-none" style={{ borderColor: G.border }} placeholder="Min. 8 characters" />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] mb-1.5" style={{ color: G.muted }}>Confirm Password</label>
                  <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required className="w-full px-4 py-3 text-sm border outline-none" style={{ borderColor: G.border }} placeholder="Re-enter password" />
                </div>
                <button type="submit" disabled={loading} className="w-full py-3.5 font-sans text-xs uppercase tracking-[0.25em] text-white" style={{ background: G.charcoal, opacity: loading ? 0.7 : 1 }}>
                  {loading ? "Resetting…" : "Reset Password"}
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="font-serif text-2xl font-light mb-1" style={{ color: G.charcoal }}>Forgot password</h1>
              <p className="text-sm mb-8" style={{ color: G.muted }}>Enter your email and we'll send you a reset link.</p>
              {error   && <div className="mb-4 px-4 py-3 text-sm rounded border" style={{ background: "#FFF5F5", borderColor: "#FED7D7", color: G.red }}>{error}</div>}
              {message && <div className="mb-4 px-4 py-3 text-sm rounded border" style={{ background: "#F0FFF4", borderColor: "#9AE6B4", color: G.green }}>{message}</div>}
              {devUrl  && <div className="mb-4 px-4 py-3 text-sm rounded border break-all" style={{ background: "#FFFBEB", borderColor: "#FDE68A", color: "#92400E" }}><span className="font-medium">Dev reset link:</span><br/><a href={devUrl} className="underline text-xs">{devUrl}</a></div>}
              <form onSubmit={handleForgot} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] mb-1.5" style={{ color: G.muted }}>Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-3 text-sm border outline-none" style={{ borderColor: G.border }} placeholder="you@example.com" />
                </div>
                <button type="submit" disabled={loading} className="w-full py-3.5 font-sans text-xs uppercase tracking-[0.25em] text-white" style={{ background: G.charcoal, opacity: loading ? 0.7 : 1 }}>
                  {loading ? "Sending…" : "Send Reset Link"}
                </button>
              </form>
              <p className="mt-6 text-center text-sm" style={{ color: G.muted }}>
                <Link href="/login" className="hover:underline" style={{ color: G.gold }}>← Back to login</Link>
              </p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
