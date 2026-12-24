import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function History() {
  const [sessions, setSessions] = useState(null);
  const [error, setError] = useState("");
  function load() { setError(""); api.listSessions().then(setSessions).catch((e) => setError(e.message)); }
  useEffect(() => { load(); }, []);
  const completed = sessions?.filter((s) => s.status !== "in_progress").length ?? 0;
  const active = sessions?.filter((s) => s.status === "in_progress").length ?? 0;

  return (
    <main className="history-page">
      <div className="page-title-row"><div><span className="eyebrow">YOUR PRACTICE</span><h1>Interview history</h1><p>Pick up where you left off or revisit your feedback.</p></div><Link className="primary-link" to="/setup">＋ New interview</Link></div>
      <ErrorBanner message={error} onRetry={load} />
      <div className="history-stats"><div><small>Total sessions</small><strong>{sessions?.length ?? "—"}</strong></div><div><small>Completed</small><strong>{sessions ? completed : "—"}</strong></div><div><small>In progress</small><strong>{sessions ? active : "—"}</strong></div></div>
      <div className="list-heading"><h2>All sessions</h2><span>{sessions ? sessions.length + " sessions" : "Loading sessions"}</span></div>
      {!sessions && !error && <p role="status">Loading your sessions...</p>}
      {sessions?.length === 0 && <div className="empty-state"><span>✳</span><h3>Your next interview starts here</h3><p>You haven't practised yet. Create a session to get started.</p><Link className="primary-link" to="/setup">Start your first interview</Link></div>}
      <div className="session-list">{sessions?.map((s) => {
        const running = s.status === "in_progress";
        const target = running ? `/interview/${s.id}` : `/report/${s.id}`;
        return <article className="session-card" key={s.id}><div className="session-icon">{running ? "◷" : "✓"}</div><div className="session-info"><h3>{s.role || s.topics.join(" · ")}</h3><p>{s.topics.join(" · ")}</p><small>{new Date(s.created_at).toLocaleString()} <span>·</span> {s.question_count} questions</small></div><span className={running ? "session-status in-progress" : "session-status"}>{running ? "In progress" : "Completed"}</span><Link className="session-action" to={target}>{running ? "Resume session →" : "View report →"}</Link></article>;
      })}</div>
    </main>
  );
}