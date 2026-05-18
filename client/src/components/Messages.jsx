import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { fileUrl } from "../lib/api.js";

export default function Messages() {
  const [convos, setConvos] = useState([]);
  const [active, setActive] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");

  async function loadConvos() {
    const { conversations } = await api("/api/messages/conversations");
    setConvos(conversations);
  }

  async function openConvo(id) {
    setActive(id);
    const { messages } = await api(`/api/messages/${id}`);
    setMsgs(messages);
  }

  useEffect(() => { loadConvos(); }, []);

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || !active) return;
    const { message } = await api(`/api/messages/${active}`, { method: "POST", body: { text } });
    setMsgs(m => [...m, message]);
    setText("");
  }

  return (
    <div className="card">
      <div className="h2">Messages</div>
      <div className="small">DM conversations</div>
      <div className="hr" />
      <div className="row" style={{ alignItems: "stretch" }}>
        <div style={{ width: 280 }}>
          {convos.length === 0 ? <div className="small">No conversations yet. Start one from a user profile.</div> : null}
          {convos.map(c => (
            <button key={c.conversation._id} className="navItem btn" style={{ width: "100%", marginBottom: 8, textAlign: "left" }}
              onClick={() => openConvo(c.conversation._id)}>
              <div className="row" style={{ justifyContent:"space-between" }}>
                <div className="row">
                  <div className="avatar" style={{ width: 34, height: 34 }}>
                    {c.other?.avatarUrl ? <img src={fileUrl(c.other.avatarUrl)} alt="" /> : <span>👤</span>}
                  </div>
                  <div>
                    <div><b>{c.other?.name || "User"}</b> <span className="small">@{c.other?.username}</span></div>
                    <div className="small">{c.last?.text ? c.last.text.slice(0, 28) : "—"}</div>
                  </div>
                </div>
                <span className="kbd">↵</span>
              </div>
            </button>
          ))}
        </div>

        <div style={{ flex: 1 }}>
          {!active ? (
            <div className="small">Select a conversation.</div>
          ) : (
            <>
              <div style={{ maxHeight: 320, overflow: "auto", paddingRight: 6 }}>
                {msgs.map(m => (
                  <div key={m._id} style={{ marginBottom: 8 }}>
                    <div className="badge">{new Date(m.createdAt).toLocaleString()}</div>
                    <div style={{ marginTop: 6 }}>{m.text}</div>
                  </div>
                ))}
              </div>
              <div className="hr" />
              <form onSubmit={send} className="row">
                <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type message…" />
                <button className="btn primary" type="submit">Send</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
