import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import RightPanel from "../components/RightPanel.jsx";
import CreatePost from "../components/CreatePost.jsx";
import PostCard from "../components/PostCard.jsx";
import Notifications from "../components/Notifications.jsx";
import Messages from "../components/Messages.jsx";
import { api } from "../lib/api.js";

export default function Home() {
  const [sp, setSp] = useSearchParams();
  const tab = sp.get("tab") || "home";
  const [posts, setPosts] = useState([]);
  const [mode, setMode] = useState("feed"); // feed/explore
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const path = mode === "explore" ? "/api/posts/explore" : "/api/posts/feed";
      const { posts } = await api(path);
      setPosts(posts);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (tab === "home") load(); }, [tab, mode]);

  useEffect(() => {
    function onKey(e) {
      if (e.key.toLowerCase() === "h") setSp({ tab: "home" });
      if (e.key.toLowerCase() === "n") setSp({ tab: "notifications" });
      if (e.key.toLowerCase() === "m") setSp({ tab: "messages" });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const center = useMemo(() => {
    if (tab === "notifications") return <Notifications />;
    if (tab === "messages") return <Messages />;
    return (
      <div>
        <CreatePost onCreated={load} />
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
          <div className="row" style={{ gap: 8 }}>
            <button className={"btn " + (mode === "feed" ? "primary" : "")} onClick={() => setMode("feed")}>Following Feed</button>
            <button className={"btn " + (mode === "explore" ? "primary" : "")} onClick={() => setMode("explore")}>Explore</button>
          </div>
          <button className="btn" onClick={load}>{loading ? "Refreshing…" : "Refresh"}</button>
        </div>
        {posts.map(p => <PostCard key={p._id} post={p} onChanged={load} />)}
        {posts.length === 0 && !loading ? <div className="card small">No posts yet. Create one or follow users.</div> : null}
      </div>
    );
  }, [tab, posts, loading, mode]);

  return (
    <Layout right={<RightPanel />}>
      {center}
    </Layout>
  );
}
