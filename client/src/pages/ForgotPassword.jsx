import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/auth/forgot-password", { method: "POST", body: { email } });
      setSent(true);
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 560 }}>
      <div className="card">
        <div className="h1">Forgot Password</div>
        <div className="small">We'll send a reset link (or print it in server console).</div>
        <div className="hr" />
        {sent ? (
          <div className="card" style={{ background: "rgba(34,197,94,0.10)" }}>
            ✅ If that email exists, a reset link was sent / printed. Check server console.
          </div>
        ) : (
          <form onSubmit={submit}>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <div className="row" style={{ justifyContent: "space-between", marginTop: 12 }}>
              <Link className="small" to="/login">Back to login</Link>
              <button className="btn primary" disabled={busy} type="submit">{busy ? "Sending…" : "Send reset link"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
