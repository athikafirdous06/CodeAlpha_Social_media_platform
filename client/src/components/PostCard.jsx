import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api, fileUrl } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";

export default function PostCard({ post, onChanged }) {
  const { user } = useAuth();
  const [comment, setComment] = useState("");
  const liked = post.likes?.some((u) => (u?._id ? u._id : u) === user?._id);

  async function toggleLike() {
    await api(`/api/posts/${post._id}/like`, { method: "POST" });
    onChanged?.();
  }

  async function addComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    await api(`/api/posts/${post._id}/comment`, { method: "POST", body: { text: comment } });
    setComment("");
    onChanged?.();
  }

  async function share() {
    const link = `${window.location.origin}/post/${post._id}`;
    await navigator.clipboard.writeText(link);
    alert("Link copied!");
  }

  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row">
          <div className="avatar">
            {post.author?.avatarUrl ? <img src={fileUrl(post.author.avatarUrl)} alt="" /> : <span>👤</span>}
          </div>
          <div>
            <div className="h2">
              <Link to={`/u/${post.author?.username}`}>{post.author?.name || "User"}</Link>
              <span className="small"> · @{post.author?.username}</span>
            </div>
            <div className="small">{new Date(post.createdAt).toLocaleString()}</div>
          </div>
        </div>

        <Link className="badge" to={`/post/${post._id}`}>Open</Link>
      </div>

      {post.text ? <div style={{ marginTop: 10, whiteSpace: "pre-wrap" }}>{post.text}</div> : null}

      {post.media?.map((m) => (
        <div key={m.url} className="postMedia">
          {m.type === "video" ? (
            <video controls src={fileUrl(m.url)} />
          ) : (
            <img src={fileUrl(m.url)} alt="media" />
          )}
        </div>
      ))}

      <div className="hr" />

      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row" style={{ gap: 8 }}>
          <button className={"btn " + (liked ? "good" : "")} onClick={toggleLike}>
            ❤️ {post.likes?.length || 0}
          </button>
          <button className="btn" onClick={share}>🔗 Share</button>
        </div>
        <span className="badge">{post.comments?.length || 0} comments</span>
      </div>

      <form onSubmit={addComment} className="row" style={{ marginTop: 10 }}>
        <input className="input" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment…" />
        <button className="btn primary" type="submit">Post</button>
      </form>

      {post.comments?.slice(0, 4).map((c) => (
        <div key={c._id} className="row" style={{ marginTop: 10, alignItems: "flex-start" }}>
          <div className="avatar" style={{ width: 34, height: 34 }}>
            {c.user?.avatarUrl ? <img src={fileUrl(c.user.avatarUrl)} alt="" /> : <span>👤</span>}
          </div>
          <div style={{ flex: 1 }}>
            <div className="small"><b>@{c.user?.username}</b> · {new Date(c.createdAt).toLocaleString()}</div>
            <div style={{ whiteSpace: "pre-wrap" }}>{c.text}</div>
          </div>
        </div>
      ))}

      {post.comments?.length > 4 ? <div className="small" style={{ marginTop: 8 }}>Open post to see all comments…</div> : null}
    </div>
  );
}
