// One question at a time: hear it, answer it, review the transcript, then submit.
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
  const [notice, setNotice] = useState("");
  const [notice, setNotice] = useState("");
  const [notice, setNotice] = useState("");
  const lastAudio = useRef(null);
  const duration = useRef(0);
  const { speaking, speak, stop: stopSpeaking } = useSpeech();

  // Only a pending question is actionable; completed sessions show the summary state.
  const question = session?.status === "in_progress"
    ? session.questions.find((item) => item.status === "pending")
    : undefined;

  // Keep the original recording so a failed transcription request can be retried.
  async function transcribe(blob, seconds) {
    lastAudio.current = { blob, seconds };
    duration.current = seconds;
    setProcessing(true);
    setError("");

    try {
      const result = await api.transcribe(id, question.id, blob);
      if (result.transcript) {
        setTranscript(result.transcript);
      } else {
        setError("We couldn't hear any speech. Record your answer again.");
      }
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

  // Read each new question aloud and stop speech when the question changes or page closes.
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
    stopSpeaking();
    clear();
    recorder.start();
  }

  // Save or skip the current question, then move to the next pending question.
  async function complete(action, status) {
    setProcessing(true);
    setError("");
    setNotice("");
    setNotice("");
    setNotice("");

    try {
      await action();

      // Generate a follow-up only after saving the answer. AI failure must not
      // undo the answer or block the candidate from moving through the session.
      if (status === "answered") {
        try {
          await api.createFollowUp(id, question.id);
        } catch {
          setNotice("Your answer was saved, but an adaptive follow-up could not be generated.");
        }
      }

      clear();
      let updated = await api.getSession(id);
      if (!updated.questions.some((item) => item.status === "pending")) {
        updated = await api.finish(id);
      }
      setSession(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  }

  const submit = () => complete(
    () => api.saveAnswer(id, question.id, {
      transcript,
      duration_sec: duration.current,
    }),
    "answered"
  );

  const skip = () => complete(
    () => api.skip(id, question.id),
    "skipped"
  );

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
      <main className="interview-loading">
        <ErrorBanner message={error} onRetry={load} />
        {!error && <p role="status">Preparing your interview room...</p>}
      </main>
    );
  }

  if (!question) {
    const answered = session.questions.filter((item) => item.status === "answered").length;

    return (
      <main className="completion-card">
        <span className="completion-icon" aria-hidden="true">✓</span>
        <span className="eyebrow">SESSION FINISHED</span>
        <h1>You've completed your practice.</h1>
        <p>
          You answered {answered} of {session.questions.length} questions.
          Your feedback is ready when you are.
        </p>
        <ErrorBanner message={error} />
        {session.status === "in_progress" && (
          <button disabled={processing} onClick={end}>Finish interview</button>
        )}
        {session.status !== "in_progress" && (
          <Link className="primary-link" to={`/report/${id}`}>View your report →</Link>
        )}
      </main>
    );
  }

  // Derive one clear activity state so the UI never displays conflicting labels.
  const status = recorder.recording
    ? "Listening"
    : processing
      ? "Thinking"
      : speaking
        ? "Speaking"
        : "Ready";
  const busy = recorder.recording || processing;
  const time = `${Math.floor(recorder.seconds / 60)}:${String(recorder.seconds % 60).padStart(2, "0")}`;
  const progress = Math.round((question.position / session.questions.length) * 100);

  return (
    <div className="interview-workspace">
      <header className="interview-topbar">
        <Link to="/" className="interview-brand">prepwise<span>.</span></Link>
        <div><span className="live-indicator" /> LIVE PRACTICE</div>
        <button
          className="exit-button"
          type="button"
          disabled={processing}
          onClick={end}
        >
          End session
        </button>
      </header>

      {/* Keep progress visible so candidates know how much of the session remains. */}
      <section
        className="interview-progress"
        aria-label="Interview progress"
        aria-valuemin={0}
        aria-valuemax={session.questions.length}
        aria-valuenow={question.position}
        role="progressbar"
      >
        <div>
          <span>
            QUESTION {String(question.position).padStart(2, "0")}
            <i> / {String(session.questions.length).padStart(2, "0")}</i>
          </span>
          <span>{progress}% complete</span>
        </div>
        <div className="progress-track">
          <span style={{ width: progress + "%" }} />
        </div>
      </section>

      <div className="interview-columns">
        <section className="question-panel" aria-labelledby="current-question">
          <div className="question-meta">
            <span className="eyebrow">YOUR INTERVIEWER IS ASKING</span>
            <div className="question-tags">
              <span>{question.topic}</span>
              <span>{question.difficulty}</span>
            </div>
          </div>

          <h1 id="current-question">{question.text}</h1>
          <button
            type="button"
            className="repeat-question"
            disabled={busy}
            onClick={() => speak(question.text)}
          >
            ↻ &nbsp; Hear question again
          </button>

          <div className="answer-hint">
            <span aria-hidden="true">✳</span>
            <div>
              <b>Take a moment to structure your thoughts.</b>
              <small>
                Speak clearly and use examples where you can.
                You can review and edit the transcript before submitting.
              </small>
            </div>
          </div>
        </section>

        <aside className="voice-panel" aria-label="Voice interview controls">
          <div className={`voice-orb voice-orb-${status.toLowerCase()}`} aria-hidden="true">
            <div className="orb-ring ring-a" />
            <div className="orb-ring ring-b" />
            <div className="orb-center">
              <span>✳</span>
              <small>AI</small>
            </div>
          </div>

          <span className="voice-label" aria-live="polite">
            {speaking
              ? "Your interviewer is speaking"
              : recorder.recording
                ? "I'm listening to you"
                : processing
                  ? "Working on your answer"
                  : "Ready when you are"}
          </span>
          <StatusBadge status={status} />

          {/* The microphone indicator reflects actual recording state, not browser permission guesses. */}
          <div className={recorder.recording ? "mic-status mic-active" : "mic-status"}>
            <span />
            {recorder.recording ? "Microphone active" : "Microphone off"}
          </div>

          <div className="voice-wave" aria-hidden="true">
            {Array.from({ length: 17 }, (_, index) => <i key={index} />)}
          </div>

          <button
            type="button"
            className={recorder.recording ? "record-button recording" : "record-button"}
            style={{ "--level": recorder.level }}
            disabled={processing}
            onClick={recorder.recording ? recorder.stop : record}
            aria-label={recorder.recording ? "Stop recording answer" : "Start recording answer"}
          >
            <span>{recorder.recording ? "■" : "●"}</span>
            {recorder.recording
              ? "Stop recording"
              : transcript
                ? "Record again"
                : "Start answering"}
          </button>
          <small className="record-caption">
            {recorder.recording
              ? `${time} / 2:00`
              : "Your microphone is only active while recording"}
          </small>
        </aside>
      </div>

      {notice && <p className="interview-notice" role="status">{notice}</p>}
      {notice && <p className="interview-notice" role="status">{notice}</p>}
      {notice && <p className="interview-notice" role="status">{notice}</p>}
      <ErrorBanner
        message={recorder.error || error}
        onRetry={error && !transcript && lastAudio.current
          ? () => transcribe(lastAudio.current.blob, lastAudio.current.seconds)
          : null}
      />

      {/* Editable transcript lets candidates correct speech-recognition mistakes before scoring. */}
      {transcript && (
        <section className="transcript-panel" aria-labelledby="transcript-heading">
          <div>
            <span className="eyebrow" id="transcript-heading">YOUR TRANSCRIBED ANSWER</span>
            <span className="transcript-ready">✓ Ready to review</span>
          </div>
          <label className="transcript-label" htmlFor="answer-transcript">
            Review and edit your answer
          </label>
          <textarea
            id="answer-transcript"
            className="transcript-editor"
            value={transcript}
            onChange={(event) => setTranscript(event.target.value)}
            rows={5}
            disabled={processing}
          />
          <div className="transcript-actions">
            <span>Check names, technical terms, and punctuation before submitting.</span>
            <button type="button" disabled={busy || !transcript.trim()} onClick={submit}>
              Submit answer →
            </button>
          </div>
        </section>
      )}

      <footer className="interview-footer">
        <span>Take your time. One question at a time.</span>
        <button type="button" disabled={busy} onClick={skip}>
          Skip this question →
        </button>
      </footer>
    </div>
  );
}
