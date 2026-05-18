import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth.jsx";
import { api } from "../lib/api.js";

export default function Layout({ children, left, right }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [unread, setUnread] = useState(0);

  async function loadUnread() {
    try {
      const { notifications } = await api("/api/notifications");
      setUnread(notifications.filter(n => !n.read).length);
    } catch {}
  }

  useEffect(() => { loadUnread(); }, []);

  return (
    <div className="container">
      <div className="grid">
        <div className="card" style={{ position: "sticky", top: 16, alignSelf: "start" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="h1">TwittOx</div>
              <div className="small">MERN Social App</div>
            </div>
            <span className="badge">@{user?.username}</span>
          </div>

          <div className="hr" />

          <Link className="navItem" to="/">
            <span>🏠 Home</span><span className="kbd">H</span>
          </Link>
          <Link className="navItem" to={`/u/${user?.username}`}>
            <span>👤 Profile</span><span className="kbd">P</span>
          </Link>

          <button className="navItem btn" onClick={() => nav("/?tab=messages")}>
            <span>💬 Messages</span><span className="kbd">M</span>
          </button>
          <button className="navItem btn" onClick={() => nav("/?tab=notifications")}>
            <span>🔔 Notifications</span><span className="row" style={{ gap: 8 }}>
              {unread > 0 ? <span className="badge" style={{ borderColor: "rgba(124,58,237,0.5)" }}>{unread}</span> : null}
              <span className="kbd">N</span>
            </span>
          </button>

          <div className="hr" />

          {left}

          <div className="hr" />

          <button className="btn danger" onClick={async () => { await logout(); nav("/login"); }}>
            Logout
          </button>

          <div className="small" style={{ marginTop: 10, opacity: 0.9 }}>
            Tip: Use <span className="kbd">Search</span> on right panel.
          </div>
        </div>

        <div>{children}</div>

        <div className="card" style={{ position: "sticky", top: 16, alignSelf: "start" }}>
          {right}
        </div>
      </div>
    </div>
  );
}
