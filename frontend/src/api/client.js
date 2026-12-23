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

// Shared by all calls: adds the ID, a timeout and readable errors
async function request(path, { headers, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      signal: AbortSignal.timeout(90_000), // Render can be slow to wake
      ...options,
      headers: { "X-Client-Id": getClientId(), ...headers },
    });
  } catch {
    // Network loss, timeout or a CORS block
    throw new Error("Cannot reach the server. Check your connection and retry.");
  }

  // fetch does not throw on 404 or 500, so check it ourselves
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const detail = typeof body.detail === "string" ? body.detail : null;
    throw new Error(detail || `Request failed (${response.status})`);
  }
  return response.json();
}

// One function per endpoint
export const api = {
  health: () => request("/health"),
  topics: () => request("/topics"),

  // Sessions
  listSessions: () => request("/sessions"),
  getSession: (id) => request(`/sessions/${id}`),
  createSession: (data) =>
    request("/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  // Answers. FormData sets its own Content-Type, so we don't add one
  transcribe: (sessionId, questionId, blob) => {
    const form = new FormData();
    const extension = blob.type.includes("mp4") ? "mp4" : "webm";
    form.append("audio", blob, `answer.${extension}`);
    return request(`/sessions/${sessionId}/questions/${questionId}/transcribe`, {
      method: "POST",
      body: form,
    });
  },
  saveAnswer: (sessionId, questionId, data) =>
    request(`/sessions/${sessionId}/questions/${questionId}/answer`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  skip: (sessionId, questionId) =>
    request(`/sessions/${sessionId}/questions/${questionId}/skip`, { method: "POST" }),
  finish: (sessionId) =>
    request(`/sessions/${sessionId}/finish`, { method: "POST" }),

  // Report
  getReport: (id) => request(`/sessions/${id}/report`),
  evaluate: (id) => request(`/sessions/${id}/evaluate`, { method: "POST" }),
};