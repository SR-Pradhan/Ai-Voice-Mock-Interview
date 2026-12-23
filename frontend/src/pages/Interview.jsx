// One question at a time: hear it, answer it, check it, submit it
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useRecorder } from "../hooks/useRecorder.js";
import { useSpeech } from "../hooks/useSpeech.js";

export default function Interview() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const lastAudio = useRef(null); // recording and length, for Retry
  const duration = useRef(0);

  const { speaking, speak, stop: stopSpeaking } = useSpeech();

  // The server knows progress, so a refresh resumes at the right question
  const question =
    session?.status === "in_progress"
      ? session.questions.find((q) => q.status === "pending")
      : undefined;

  async function transcribe(blob, seconds) {
    lastAudio.current = { blob, seconds };
    duration.current = seconds;
    setProcessing(true);
    setError("");
    try {
      const result = await api.transcribe(id, question.id, blob);
      if (result.transcript) setTranscript(result.transcript);
      else setError("We couldn't hear any speech. Record your answer again.");
    } catch (e) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  }

  const recorder = useRecorder(transcribe);

  function load() {
    setError("");
    api.getSession(id).then(setSession).catch((e) => setError(e.message));
  }
  useEffect(() => {
    load();
  }, [id]);

  // Read each new question aloud
  useEffect(() => {
    if (question) speak(question.text);
    return stopSpeaking;
  }, [question?.id, speak, stopSpeaking]);

  function clear() {
    setTranscript("");
    setError("");
    lastAudio.current = null;
  }

  function record() {
    stopSpeaking(); // so the mic doesn't pick up the question
    clear();
    recorder.start();
  }

  // Shared by submit and skip. Buttons are disabled while it runs.
  async function complete(action, status) {
    setProcessing(true);
    setError("");
    try {
      await action();
      const questions = session.questions.map((q) =>
        q.id === question.id ? { ...q, status } : q
      );
      clear();
      setSession({ ...session, questions });
      // That was the last one, so end the interview
      if (!questions.some((q) => q.status === "pending")) {
        setSession(await api.finish(id));
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  }

  const submit = () =>
    complete(
      () => api.saveAnswer(id, question.id, { transcript, duration_sec: duration.current }),
      "answered"
    );
  const skip = () => complete(() => api.skip(id, question.id), "skipped");

  async function end() {
    if (!window.confirm("End the interview? Unsubmitted answers are lost.")) return;
    stopSpeaking();
    setProcessing(true);
    setError("");
    try {
      setSession(await api.finish(id));
      clear();
    } catch (e) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  }

  if (!session) {
    return (
      <main>
        <ErrorBanner message={error} onRetry={load} />
        {!error && <p role="status">Loading interview...</p>}
      </main>
    );
  }

  // Nothing left to ask
  if (!question) {
    const answered = session.questions.filter((q) => q.status === "answered").length;
    return (
      <main>
        <h1>Interview complete</h1>
        <p>You answered {answered} of {session.questions.length} questions.</p>
        <ErrorBanner message={error} />
        {session.status === "in_progress" && (
          <button type="button" disabled={processing} onClick={end}>Finish interview</button>
        )}
        {session.status !== "in_progress" && <Link to={`/report/${id}`}>View report</Link>}
      </main>
    );
  }

  const status = recorder.recording ? "Listening"
    : processing ? "Processing"
    : speaking ? "Speaking"
    : "Ready";
  const busy = recorder.recording || processing;
  const time = `${Math.floor(recorder.seconds / 60)}:${String(recorder.seconds % 60).padStart(2, "0")}`;

  return (
    <main>
      <div className="row">
        <h1>Question {question.position} of {session.questions.length}</h1>
        <StatusBadge status={status} />
      </div>
      <progress value={question.position} max={session.questions.length} />

      <p className="tags">{question.topic}, {question.difficulty}</p>
      <p className="question">{question.text}</p>
      <button type="button" className="link" disabled={busy}
        onClick={() => speak(question.text)}>
        Repeat question
      </button>

      <div className="mic-area">
        <button type="button"
          className={recorder.recording ? "mic on" : "mic"}
          style={{ "--level": recorder.level }}
          disabled={processing}
          onClick={recorder.recording ? recorder.stop : record}>
          {recorder.recording ? "Stop" : transcript ? "Redo" : "Answer"}
        </button>
        <p>{recorder.recording ? `${time} of 2:00` : "Press to start, press again to stop"}</p>
      </div>

      <ErrorBanner message={recorder.error || error}
        onRetry={error && !transcript && lastAudio.current
          ? () => transcribe(lastAudio.current.blob, lastAudio.current.seconds)
          : null} />

      {transcript && (
        <section>
          <h2>Your answer</h2>
          <p className="transcript">{transcript}</p>
          <button type="button" disabled={busy} onClick={submit}>Submit answer</button>
        </section>
      )}

      <div className="actions">
        <button type="button" disabled={busy} onClick={skip}>Skip question</button>
        <button type="button" disabled={busy} onClick={end}>End interview</button>
      </div>
    </main>
  );
}