import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth.jsx";

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name:"", username:"", email:"", password:"" });
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await signup(form);
      nav("/");
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 560 }}>
      <div className="card">
        <div className="h1">Create account</div>
        <div className="small">Join TwittOx 🚀</div>
        <div className="hr" />
        <form onSubmit={submit}>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" />
          <div style={{ height: 10 }} />
          <input className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Username (letters/numbers/_)" />
          <div style={{ height: 10 }} />
          <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" />
          <div style={{ height: 10 }} />
          <input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password (min 6)" />
          <div className="row" style={{ justifyContent: "flex-end", marginTop: 12 }}>
            <button className="btn primary" disabled={busy} type="submit">{busy ? "Creating…" : "Sign up"}</button>
          </div>
        </form>
        <div className="hr" />
        <div className="small">Already have account? <Link to="/login"><b>Login</b></Link></div>
      </div>
    </div>
  );
}
