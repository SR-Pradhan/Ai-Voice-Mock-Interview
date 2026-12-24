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
  const lastAudio = useRef(null);
  const duration = useRef(0);
  const { speaking, speak, stop: stopSpeaking } = useSpeech();
  const question = session?.status === "in_progress" ? session.questions.find((q) => q.status === "pending") : undefined;

  async function transcribe(blob, seconds) {
    lastAudio.current = { blob, seconds }; duration.current = seconds; setProcessing(true); setError("");
    try { const result = await api.transcribe(id, question.id, blob); if (result.transcript) setTranscript(result.transcript); else setError("We couldn't hear any speech. Record your answer again."); }
    catch (e) { setError(e.message); } finally { setProcessing(false); }
  }
  const recorder = useRecorder(transcribe);
  function load() { setError(""); api.getSession(id).then(setSession).catch((e) => setError(e.message)); }
  useEffect(() => { load(); }, [id]);
  useEffect(() => { if (question) speak(question.text); return stopSpeaking; }, [question?.id, speak, stopSpeaking]);
  function clear() { setTranscript(""); setError(""); lastAudio.current = null; }
  function record() { stopSpeaking(); clear(); recorder.start(); }
  async function complete(action, status) {
    setProcessing(true); setError("");
    try { await action(); const questions = session.questions.map((q) => q.id === question.id ? { ...q, status } : q); clear(); setSession({ ...session, questions }); if (!questions.some((q) => q.status === "pending")) setSession(await api.finish(id)); }
    catch (e) { setError(e.message); } finally { setProcessing(false); }
  }
  const submit = () => complete(() => api.saveAnswer(id, question.id, { transcript, duration_sec: duration.current }), "answered");
  const skip = () => complete(() => api.skip(id, question.id), "skipped");
  async function end() {
    if (!window.confirm("End the interview? Unsubmitted answers are lost.")) return;
    stopSpeaking(); setProcessing(true); setError("");
    try { setSession(await api.finish(id)); clear(); } catch (e) { setError(e.message); } finally { setProcessing(false); }
  }
  if (!session) return <main className="interview-loading"><ErrorBanner message={error} onRetry={load} />{!error && <p role="status">Preparing your interview room...</p>}</main>;
  if (!question) {
    const answered = session.questions.filter((q) => q.status === "answered").length;
    return <main className="completion-card"><span className="completion-icon">✓</span><span className="eyebrow">SESSION FINISHED</span><h1>You've completed your practice.</h1><p>You answered {answered} of {session.questions.length} questions. Your feedback is ready when you are.</p><ErrorBanner message={error} />{session.status === "in_progress" && <button disabled={processing} onClick={end}>Finish interview</button>}{session.status !== "in_progress" && <Link className="primary-link" to={`/report/${id}`}>View your report →</Link>}</main>;
  }
  const status = recorder.recording ? "Listening" : processing ? "Processing" : speaking ? "Speaking" : "Ready";
  const busy = recorder.recording || processing;
  const time = `${Math.floor(recorder.seconds / 60)}:${String(recorder.seconds % 60).padStart(2, "0")}`;
  const progress = Math.round((question.position / session.questions.length) * 100);

  return <div className="interview-workspace">
    <header className="interview-topbar"><Link to="/" className="interview-brand">prepwise<span>.</span></Link><div><span className="live-indicator" /> LIVE PRACTICE</div><button className="exit-button" type="button" disabled={processing} onClick={end}>End session</button></header>
    <div className="interview-progress"><div><span>QUESTION {String(question.position).padStart(2,"0")} <i>/ {String(session.questions.length).padStart(2,"0")}</i></span><span>{progress}% complete</span></div><div className="progress-track"><span style={{width: progress + "%"}} /></div></div>
    <div className="interview-columns">
      <section className="question-panel"><div className="question-meta"><span className="eyebrow">YOUR INTERVIEWER IS ASKING</span><div className="question-tags"><span>{question.topic}</span><span>{question.difficulty}</span></div></div><h1>{question.text}</h1><button type="button" className="repeat-question" disabled={busy} onClick={() => speak(question.text)}>↻ &nbsp; Hear question again</button><div className="answer-hint"><span>✳</span><div><b>Take a moment to structure your thoughts.</b><small>Speak clearly and use examples where you can. Your answer will be transcribed for review.</small></div></div></section>
      <aside className="voice-panel"><div className="voice-orb"><div className="orb-ring ring-a" /><div className="orb-ring ring-b" /><div className="orb-center"><span>✳</span><small>AI</small></div></div><span className="voice-label">{speaking ? "Your interviewer is speaking" : recorder.recording ? "I'm listening to you" : processing ? "Working on your answer" : "Ready when you are"}</span><StatusBadge status={status} /><div className="voice-wave" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><button type="button" className={recorder.recording ? "record-button recording" : "record-button"} style={{"--level": recorder.level}} disabled={processing} onClick={recorder.recording ? recorder.stop : record}><span>{recorder.recording ? "■" : "●"}</span>{recorder.recording ? "Stop recording" : transcript ? "Record again" : "Start answering"}</button><small className="record-caption">{recorder.recording ? `${time} / 2:00` : "Your microphone is only active while recording"}</small></aside>
    </div>
    <ErrorBanner message={recorder.error || error} onRetry={error && !transcript && lastAudio.current ? () => transcribe(lastAudio.current.blob, lastAudio.current.seconds) : null} />
    {transcript && <section className="transcript-panel"><div><span className="eyebrow">YOUR TRANSCRIBED ANSWER</span><span className="transcript-ready">✓ Ready to submit</span></div><p>{transcript}</p><button type="button" disabled={busy} onClick={submit}>Submit answer →</button></section>}
    <footer className="interview-footer"><span>Take your time. One question at a time.</span><button type="button" disabled={busy} onClick={skip}>Skip this question →</button></footer>
  </div>;
}