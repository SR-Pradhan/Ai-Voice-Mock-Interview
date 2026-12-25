// Every backend call goes through this file.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, { headers, ...options } = {}) {
  let response;
  const token = sessionStorage.getItem("authToken");

  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      signal: AbortSignal.timeout(90_000),
      ...options,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw new Error("Cannot reach the server. Check your connection and retry.");
  }

  if (response.status === 401 && token && !path.startsWith("/auth/")) {
    sessionStorage.setItem("sessionExpired", "true");
    window.dispatchEvent(new Event("auth:expired"));
    throw new Error("Your session has expired. Please sign in again.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(
      typeof body.detail === "string"
        ? body.detail
        : `Request failed (${response.status})`
    );
  }

  return response.json();
}

export const api = {
  health: () => request("/health"),
  topics: () => request("/topics"),

  register: (email, password) => request("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  }),

  login: (email, password) => request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  }),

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
    return request(`/sessions/${sessionId}/questions/${questionId}/transcribe`, {
      method: "POST",
      body: form,
    });
  },

  createFollowUp: (sessionId, questionId) =>
    request(`/sessions/${sessionId}/questions/${questionId}/follow-up`, {
      method: "POST",
    }),

  saveAnswer: (sessionId, questionId, data) =>
    request(`/sessions/${sessionId}/questions/${questionId}/answer`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  skip: (sessionId, questionId) =>
    request(`/sessions/${sessionId}/questions/${questionId}/skip`, {
      method: "POST",
    }),

  finish: (sessionId) =>
    request(`/sessions/${sessionId}/finish`, { method: "POST" }),

  getReport: (id) => request(`/sessions/${id}/report`),
  evaluate: (id) => request(`/sessions/${id}/evaluate`, { method: "POST" }),
};
