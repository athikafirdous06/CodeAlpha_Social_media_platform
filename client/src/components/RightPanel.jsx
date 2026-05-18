import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { Link, useNavigate } from "react-router-dom";
import { fileUrl } from "../lib/api.js";

export default function RightPanel() {
  const [q, setQ] = useState("");
  const [users, setUsers] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        if (!q.trim()) { setUsers([]); return; }
        const { users } = await api(`/api/users/search?q=${encodeURIComponent(q.trim())}`);
        setUsers(users);
      } catch {
        setUsers([]);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div>
      <div className="h2">Search Users</div>
      <div className="small">Find people by name / username</div>
      <div className="hr" />
      <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search @username or name…" />
      <div style={{ marginTop: 10 }}>
        {users.map(u => (
          <Link key={u._id} to={`/u/${u.username}`} className="navItem" style={{ marginBottom: 8, display:"block" }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div className="row">
                <div className="avatar" style={{ width: 34, height: 34 }}>
                  {u.avatarUrl ? <img src={fileUrl(u.avatarUrl)} alt="" /> : <span>👤</span>}
                </div>
                <div>
                  <div><b>{u.name}</b> <span className="small">@{u.username}</span></div>
                  <div className="small">{u.bio || "—"}</div>
                </div>
              </div>
              <span className="badge">{u.followers?.length || 0} followers</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="hr" />
      <button className="btn" onClick={() => nav("/?tab=explore")}>✨ Explore</button>
    </div>
  );
}
