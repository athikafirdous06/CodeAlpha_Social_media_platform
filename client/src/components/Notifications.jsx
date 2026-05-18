import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { Link } from "react-router-dom";

export default function Notifications() {
  const [items, setItems] = useState([]);
  async function load() {
    const { notifications } = await api("/api/notifications");
    setItems(notifications);
  }
  useEffect(() => { load(); }, []);

  async function markRead() {
    await api("/api/notifications/mark-read", { method: "POST" });
    load();
  }

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="h2">Notifications</div>
          <div className="small">Likes, comments, follows</div>
        </div>
        <button className="btn" onClick={markRead}>Mark read</button>
      </div>
      <div className="hr" />
      {items.length === 0 ? <div className="small">No notifications yet.</div> : null}
      {items.map(n => (
        <div key={n._id} className="navItem" style={{ display: "block", marginBottom: 8, background: n.read ? "transparent" : "rgba(124,58,237,0.10)" }}>
          <div className="small">{new Date(n.createdAt).toLocaleString()}</div>
          <div style={{ marginTop: 4 }}>
            <b>@{n.from?.username}</b>{" "}
            {n.type === "like" ? "liked your post" : n.type === "comment" ? "commented on your post" : "followed you"}
            {n.post?._id ? <> · <Link to={`/post/${n.post._id}`}>Open</Link></> : null}
          </div>
        </div>
      ))}
    </div>
  );
}
