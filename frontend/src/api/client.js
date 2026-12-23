// Every backend call goes through this file, so errors and timeouts
// are handled in one place.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      // Give up after 90s. Render's free server can take about a minute to wake.
      signal: AbortSignal.timeout(90_000),
      ...options,
    });
  } catch {
    // fetch throws on network loss, timeout or a CORS block
    throw new Error("Cannot reach the server. Check your connection and retry.");
  }

  // fetch does NOT throw on 404 or 500, so check it ourselves
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const detail = typeof body.detail === "string" ? body.detail : null;
    throw new Error(detail || `Request failed (${response.status})`);
  }

  return response.json();
}

// One small function per endpoint. More get added as we build.
export const api = {
  health: () => request("/health"),
};