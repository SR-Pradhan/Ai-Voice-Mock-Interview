// Shows the saved report, creating it on the first visit
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
function unscoredMessage(item) { if (item.reason) return item.reason; if (item.status === "skipped") return "You skipped this question."; return "Not answered before the interview ended."; }

export default function Report() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const started = useRef(null);
  async function run(action) { setBusy(true); setError(""); try { setReport(await action()); } catch (e) { setError(e.message); } finally { setBusy(false); } }
  const load = () => run(() => api.getReport(id).catch(() => api.evaluate(id)));
  useEffect(() => { if (started.current === id) return; started.current = id; load(); }, [id]);
  if (!report) return <main className="report-loading"><span className="eyebrow">YOUR PERFORMANCE REVIEW</span><h1>Preparing your report</h1><ErrorBanner message={error} onRetry={load} />{busy && <p role="status">Evaluating your answers. This can take a minute.</p>}</main>;

  const score = report.overall;
  const scored = report.items.filter((item) => item.scores);
  const criteria = ["accuracy","depth","clarity","relevance","communication"];
  return <main className="report-page">
    <div className="report-heading"><div><span className="eyebrow">YOUR PERFORMANCE REVIEW</span><h1>Interview report</h1><p>A breakdown of what went well and where to focus next.</p></div><Link className="report-back" to="/history">← All sessions</Link></div>
    <section className="report-hero"><div className="report-score"><span>OVERALL SCORE</span><strong>{score === null ? "—" : score.toFixed ? score.toFixed(1) : score}<small>/ 5</small></strong><div className="score-stars">✦ ✦ ✦ ✦ ✦</div></div><div className="report-summary"><span className="eyebrow">COACH'S SUMMARY</span><p>{report.summary}</p><div className="summary-meta"><span>✓ {report.evaluated} answers evaluated</span><span>◷ {report.total} questions total</span></div></div></section>
    <ErrorBanner message={error} />
    {report.status !== "evaluated" && <div className="retry-strip"><span>Some answers still need evaluation.</span><button disabled={busy} onClick={() => run(() => api.evaluate(id))}>{busy ? "Retrying..." : "Retry evaluations"}</button></div>}
    <section className="report-insights"><div className="insight-card strengths"><span className="insight-icon">↗</span><h2>What went well</h2>{report.strengths.length ? <ul>{report.strengths.map((text) => <li key={text}>{text}</li>)}</ul> : <p>No strengths recorded yet.</p>}</div><div className="insight-card improvements"><span className="insight-icon">◎</span><h2>Room to improve</h2>{report.improvements.length ? <ul>{report.improvements.map((text) => <li key={text}>{text}</li>)}</ul> : <p>No improvement areas recorded yet.</p>}</div></section>
    <section className="criteria-section"><div className="list-heading"><div><span className="eyebrow">THE FIVE DIMENSIONS</span><h2>How your answers are assessed</h2></div></div><div className="criteria-grid">{criteria.map((name) => <div key={name}><span>{name}</span><small>Scored from 1 to 5</small></div>)}</div></section>
    <section className="answer-review"><div className="list-heading"><div><span className="eyebrow">DETAILED FEEDBACK</span><h2>Question-by-question review</h2></div><span>{scored.length} / {report.total} scored</span></div>{report.items.map((item) => <article className="review-card" key={item.position}><div className="review-title"><span>Q{String(item.position).padStart(2,"0")}</span><h3>{item.question}</h3></div>{item.transcript && <div className="review-transcript"><small>YOUR ANSWER</small><p>{item.transcript}</p></div>}{item.scores ? <div className="review-scores">{Object.entries(item.scores).map(([name,value]) => <div key={name}><span>{name}</span><b>{value}<small>/5</small></b><div className="mini-track"><i style={{width: (Number(value)/5*100)+"%"}} /></div></div>)}</div> : <p className="unscored"><strong>Not scored:</strong> {unscoredMessage(item)}</p>}{item.feedback && <p className="review-feedback">{item.feedback}</p>}</article>)}</section>
    <div className="report-bottom"><div><span className="eyebrow">KEEP THE MOMENTUM</span><h2>Every answer is a chance to get better.</h2></div><Link className="primary-link" to="/setup">Start another practice →</Link></div>
    <p className="scoring-note">Scoring evaluates accuracy, depth, clarity, relevance and communication from the transcript only. Tone and pronunciation are not judged. Overall score averages scored answers; skipped questions are excluded.</p>
  </main>;
}