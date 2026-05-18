import React, { useState } from "react";
import { api } from "../lib/api.js";

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const form = new FormData();
      form.append("text", text);
      for (const f of files) form.append("media", f);
      await api("/api/posts", { method: "POST", body: form, isForm: true });
      setText("");
      setFiles([]);
      onCreated?.();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <div className="h2">Create Post</div>
      <div className="small">Text + photo/video (max 4 files, 25MB each)</div>
      <div className="hr" />
      <form onSubmit={submit}>
        <textarea className="input" rows="3" value={text} onChange={(e) => setText(e.target.value)} placeholder="What's happening?" />
        <div className="row" style={{ marginTop: 10 }}>
          <input
            className="input"
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={(e) => setFiles([...e.target.files])}
          />
          <button className="btn primary" disabled={busy} type="submit">{busy ? "Posting…" : "Post"}</button>
        </div>
        {files?.length ? <div className="small" style={{ marginTop: 8 }}>{files.length} file(s) selected</div> : null}
      </form>
    </div>
  );
}
