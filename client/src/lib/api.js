const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export async function api(path, { method="GET", body, isForm=false } = {}) {
  const opts = {
    method,
    credentials: "include",
    headers: {}
  };

  if (body) {
    if (isForm) {
      opts.body = body;
    } else {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
  }

  const res = await fetch(`${API_BASE}${path}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || "Request failed";
    throw new Error(msg);
  }
  return data;
}

export function fileUrl(url) {
  const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${API}${url}`;
}
