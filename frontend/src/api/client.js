// Every backend call goes through this file
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function getClientId() {
  try {
    let id = localStorage.getItem("clientId");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("clientId", id); }
    return id;
  } catch {
    window.fallbackClientId ??= crypto.randomUUID();
    return window.fallbackClientId;
  }
}

async function request(path, { headers, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      signal: AbortSignal.timeout(90_000),
      ...options,
      headers: { "X-Client-Id": getClientId(), ...headers },
    });
  } catch {
    throw new Error("Cannot reach the server. Check your connection and retry.");
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(typeof body.detail === "string" ? body.detail : `Request failed (${response.status})`);
  }
  return response.json();
}

export const api = {
  health: () => request("/health"),
  topics: () => request("/topics"),
  parseResume: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/resumes/parse", { method: "POST", body: form });
  },
  listSessions: () => request("/sessions"),
  getSession: (id) => request(`/sessions/${id}`),
  createSession: (data) => request("/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }),
  transcribe: (sessionId, questionId, blob) => {
    const form = new FormData();
    const extension = blob.type.includes("mp4") ? "mp4" : "webm";
    form.append("audio", blob, `answer.${extension}`);
    return request(`/sessions/${sessionId}/questions/${questionId}/transcribe`, { method: "POST", body: form });
  },
  createFollowUp: (sessionId, questionId) => request(`/sessions/${sessionId}/questions/${questionId}/follow-up`, { method: "POST" }),
  createFollowUp: (sessionId, questionId) => request(`/sessions/${sessionId}/questions/${questionId}/follow-up`, { method: "POST" }),
  createFollowUp: (sessionId, questionId) => request(`/sessions/${sessionId}/questions/${questionId}/follow-up`, { method: "POST" }),
  saveAnswer: (sessionId, questionId, data) => request(`/sessions/${sessionId}/questions/${questionId}/answer`, {
    method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  }),
  skip: (sessionId, questionId) => request(`/sessions/${sessionId}/questions/${questionId}/skip`, { method: "POST" }),
  finish: (sessionId) => request(`/sessions/${sessionId}/finish`, { method: "POST" }),
  getReport: (id) => request(`/sessions/${id}/report`),
  evaluate: (id) => request(`/sessions/${id}/evaluate`, { method: "POST" }),
};
