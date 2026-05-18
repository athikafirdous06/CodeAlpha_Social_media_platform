import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth.jsx";

export default function Login() {
  const { login } = useAuth();
  const [emailOrUsername, setVal] = useState("");
  const [password, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await login(emailOrUsername, password);
      nav(loc.state?.from || "/");
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <div className="card">
        <div className="h1">Login</div>
        <div className="small">Welcome back 👋</div>
        <div className="hr" />
        <form onSubmit={submit}>
          <input className="input" value={emailOrUsername} onChange={(e) => setVal(e.target.value)} placeholder="Email or Username" />
          <div style={{ height: 10 }} />
          <input className="input" type="password" value={password} onChange={(e) => setPw(e.target.value)} placeholder="Password" />
          <div className="row" style={{ justifyContent: "space-between", marginTop: 12 }}>
            <Link className="small" to="/forgot-password">Forgot password?</Link>
            <button className="btn primary" disabled={busy} type="submit">{busy ? "Logging in…" : "Login"}</button>
          </div>
        </form>
        <div className="hr" />
        <div className="small">New here? <Link to="/signup"><b>Create account</b></Link></div>
      </div>
    </div>
  );
}
