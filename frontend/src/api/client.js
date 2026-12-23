// Every backend call goes through this file
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// A random ID that marks this browser as the owner of its sessions
function getClientId() {
  try {
    let id = localStorage.getItem("clientId");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("clientId", id);
    }
    return id;
  } catch {
    // Storage blocked: keep one ID until the page is reloaded
    window.fallbackClientId ??= crypto.randomUUID();
    return window.fallbackClientId;
  }
}

async function request(path, { headers, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      signal: AbortSignal.timeout(90_000), // Render can be slow to wake
      ...options,
      headers: { "X-Client-Id": getClientId(), ...headers },
    });
  } catch {
    throw new Error("Cannot reach the server. Check your connection and retry.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const detail = typeof body.detail === "string" ? body.detail : null;
    throw new Error(detail || `Request failed (${response.status})`);
  }
  return response.json();
}

export const api = {
  health: () => request("/health"),
  topics: () => request("/topics"),
  getSession: (id) => request(`/sessions/${id}`),
  createSession: (data) =>
    request("/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
};