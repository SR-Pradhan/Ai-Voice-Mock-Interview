// Past interviews from this browser
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function History() {
  const [sessions, setSessions] = useState(null);
  const [error, setError] = useState("");

  function load() {
    setError("");
    api.listSessions().then(setSessions).catch((e) => setError(e.message));
  }
  useEffect(() => {
    load();
  }, []);

  return (
    <main>
      <h1>Your interviews</h1>
      <ErrorBanner message={error} onRetry={load} />
      {!sessions && !error && <p role="status">Loading...</p>}
      {sessions?.length === 0 && (
        <p>No interviews yet. <Link to="/setup">Start your first one</Link>.</p>
      )}
      <ul>
        {sessions?.map((s) => {
          const running = s.status === "in_progress";
          return (
            <li key={s.id}>
              <strong>{s.topics.join(", ")}</strong>
              <br />
              {new Date(s.created_at).toLocaleString()}, {s.question_count} questions
              <br />
              <Link to={running ? `/interview/${s.id}` : `/report/${s.id}`}>
                {running ? "Resume interview" : "View report"}
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}