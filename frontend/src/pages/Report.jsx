// Shows the saved report, creating it on the first visit
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";

// Plain-language explanation for an answer that has no score
function unscoredMessage(item) {
  if (item.reason) return item.reason;
  if (item.status === "skipped") return "You skipped this question.";
  return "Not answered before the interview ended.";
}

export default function Report() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const started = useRef(null); // stops StrictMode evaluating twice

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      setReport(await action());
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  // Use the saved report, or create it if there is none
  const load = () => run(() => api.getReport(id).catch(() => api.evaluate(id)));

  useEffect(() => {
    if (started.current === id) return;
    started.current = id;
    load();
  }, [id]);

  if (!report) {
    return (
      <main>
        <h1>Your report</h1>
        <ErrorBanner message={error} onRetry={load} />
        {busy && <p role="status">Evaluating your answers. This can take a minute.</p>}
      </main>
    );
  }

  return (
    <main>
      <h1>Your report</h1>
      <p className="score">
        {report.overall === null ? "Not scored" : `${report.overall} / 5`}
      </p>
      <p>{report.evaluated} of {report.total} questions scored</p>
      <p>{report.summary}</p>

      <ErrorBanner message={error} />
      {report.status !== "evaluated" && (
        <button disabled={busy} onClick={() => run(() => api.evaluate(id))}>
          {busy ? "Retrying..." : "Retry failed evaluations"}
        </button>
      )}

      {[["Strengths", report.strengths], ["To improve", report.improvements]].map(
        ([title, list]) =>
          list.length > 0 && (
            <section key={title}>
              <h2>{title}</h2>
              <ul>{list.map((text) => <li key={text}>{text}</li>)}</ul>
            </section>
          )
      )}

      <h2>Question by question</h2>
      {report.items.map((item) => (
        <section className="item" key={item.position}>
          <h3>{item.position}. {item.question}</h3>
          {item.transcript && <p className="transcript">{item.transcript}</p>}
          {item.scores ? (
            <div className="tiles">
              {Object.entries(item.scores).map(([name, value]) => (
                <div key={name}><strong>{value}/5</strong>{name}</div>
              ))}
            </div>
          ) : (
            <p><strong>Not scored:</strong> {unscoredMessage(item)}</p>
          )}
          <p>{item.feedback}</p>
        </section>
      ))}

      <h2>How scoring works</h2>
      <p>
        An AI scores accuracy, depth, clarity, relevance and communication from 1 to 5,
        using only the transcript. Tone and pronunciation are not judged. The overall
        score averages scored answers, and skipped questions are not counted.
      </p>
      <Link to="/">Start a new interview</Link>
    </main>
  );
}