import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import RightPanel from "../components/RightPanel.jsx";
import PostCard from "../components/PostCard.jsx";
import { api, fileUrl } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";

export default function Profile() {
  const { username } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [busy, setBusy] = useState(false);

  async function load() {
    const { user: u, posts } = await api(`/api/users/${username}`);
    setProfile(u);
    setPosts(posts);
  }

  useEffect(() => { load(); }, [username]);

  const isMe = profile?._id === user?._id;
  const isFollowing = profile?.followers?.some((x) => String(x) === String(user?._id));

  async function toggleFollow() {
    if (!profile?._id) return;
    setBusy(true);
    try {
      await api(`/api/users/${profile._id}/follow`, { method: "POST" });
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function startChat() {
    const { conversation } = await api("/api/messages/conversations", { method: "POST", body: { otherId: profile._id } });
    // go to messages tab on home; user can select convo
    window.location.href = "/?tab=messages";
  }

  return (
    <Layout right={<RightPanel />}>
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div className="row">
            <div className="avatar" style={{ width: 58, height: 58, borderRadius: 18 }}>
              {profile?.avatarUrl ? <img src={fileUrl(profile.avatarUrl)} alt="" /> : <span style={{ fontSize: 24 }}>👤</span>}
            </div>
            <div>
              <div className="h1">{profile?.name || "Profile"}</div>
              <div className="small">@{profile?.username}</div>
              <div className="small" style={{ marginTop: 6 }}>{profile?.bio || "No bio yet."}</div>
            </div>
          </div>
          <div className="row">
            {isMe ? <span className="badge">This is you</span> : (
              <>
                <button className={"btn " + (isFollowing ? "" : "primary")} disabled={busy} onClick={toggleFollow}>
                  {isFollowing ? "Unfollow" : "Follow"}
                </button>
                <button className="btn" onClick={startChat}>Message</button>
              </>
            )}
          </div>
        </div>

        <div className="hr" />
        <div className="row" style={{ gap: 10 }}>
          <span className="badge">{profile?.followers?.length || 0} followers</span>
          <span className="badge">{profile?.following?.length || 0} following</span>
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        {posts.map(p => <PostCard key={p._id} post={p} onChanged={load} />)}
        {posts.length === 0 ? <div className="card small">No posts yet.</div> : null}
      </div>
    </Layout>
  );
}
