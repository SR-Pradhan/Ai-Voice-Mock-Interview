// Step 1: choose options. Step 2: check the summary, then start.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import TopicPicker from "../components/TopicPicker.jsx";

export default function Setup() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [selected, setSelected] = useState([]);
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [count, setCount] = useState(5);
  const [session, setSession] = useState(null); // set once created
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function loadTopics() {
    setError("");
    api.topics().then(setTopics).catch((e) => setError(e.message));
  }
  // Braces matter: an effect must not return a value here
  useEffect(() => {
    loadTopics();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault(); // stop the page reloading
    setBusy(true); // disables the button, so no double submit
    setError("");
    try {
      setSession(
        await api.createSession({
          role: role.trim() || null,
          topics: selected,
          difficulty: difficulty || null,
          question_count: count,
        })
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Step 2: the summary
  if (session) {
    return (
      <main>
        <h1>Interview summary</h1>
        <ul>
          <li>Role: {session.role || "Not specified"}</li>
          <li>Topics: {session.topics.join(", ")}</li>
          <li>Difficulty: {session.difficulty || "Mixed"}</li>
          <li>Questions: {session.question_count}</li>
        </ul>
        <button onClick={() => navigate(`/interview/${session.id}`)}>
          Start interview
        </button>
        <button onClick={() => setSession(null)}>Change options</button>
      </main>
    );
  }

  // Step 1: the form
  return (
    <main>
      <h1>Set up your mock interview</h1>
      <ErrorBanner message={error} onRetry={topics.length ? null : loadTopics} />
      {!topics.length && !error && <p role="status">Loading topics...</p>}

      <form onSubmit={handleSubmit}>
        <label>
          Target role (optional)
          <input value={role} maxLength={100} onChange={(e) => setRole(e.target.value)} />
        </label>

        <TopicPicker topics={topics} selected={selected} onChange={setSelected} />

        <label>
          Difficulty
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">Mixed</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </label>

        <label>
          Number of questions (1-10)
          <input
            type="number"
            min={1}
            max={10}
            required
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
        </label>

        <button disabled={busy || !selected.length}>
          {busy ? "Creating..." : "Review interview"}
        </button>
        {!selected.length && <p role="status">Select at least one topic to continue.</p>}
      </form>
    </main>
  );
}