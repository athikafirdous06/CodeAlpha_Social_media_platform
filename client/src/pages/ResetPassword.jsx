import React, { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";

export default function ResetPassword() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const [email, setEmail] = useState(sp.get("email") || "");
  const [token, setToken] = useState(sp.get("token") || "");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/auth/reset-password", { method: "POST", body: { email, token, newPassword: pw } });
      alert("Password reset done. Login now.");
      nav("/login");
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 620 }}>
      <div className="card">
        <div className="h1">Reset Password</div>
        <div className="small">Paste token from link, set new password.</div>
        <div className="hr" />
        <form onSubmit={submit}>
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <div style={{ height: 10 }} />
          <input className="input" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token" />
          <div style={{ height: 10 }} />
          <input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password (min 6)" />
          <div className="row" style={{ justifyContent: "space-between", marginTop: 12 }}>
            <Link className="small" to="/login">Back to login</Link>
            <button className="btn primary" disabled={busy} type="submit">{busy ? "Resetting…" : "Reset"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
