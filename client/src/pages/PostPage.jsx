import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import RightPanel from "../components/RightPanel.jsx";
import PostCard from "../components/PostCard.jsx";
import { api } from "../lib/api.js";

export default function PostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);

  async function load() {
    const { post } = await api(`/api/posts/${id}`);
    setPost(post);
  }

  useEffect(() => { load(); }, [id]);

  return (
    <Layout right={<RightPanel />}>
      {post ? <PostCard post={post} onChanged={load} /> : <div className="card">Loading…</div>}
    </Layout>
  );
}
