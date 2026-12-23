// One question at a time: hear it, answer it, check the transcript
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useRecorder } from "../hooks/useRecorder.js";
import { useSpeech } from "../hooks/useSpeech.js";

export default function Interview() {
  const { id } = useParams(); // session ID from the URL
  const [session, setSession] = useState(null);
  const [index, setIndex] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const lastAudio = useRef(null); // kept so Retry needs no re-recording

  const { speaking, speak, stop: stopSpeaking } = useSpeech();

  async function transcribe(blob) {
    lastAudio.current = blob;
    setProcessing(true);
    setError("");
    try {
      const result = await api.transcribe(id, session.questions[index].id, blob);
      if (result.transcript) setTranscript(result.transcript);
      else setError("We couldn't hear any speech. Record your answer again.");
    } catch (e) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  }

  const recorder = useRecorder(transcribe);
  const question = session?.questions[index];

  useEffect(() => {
    api.getSession(id).then(setSession).catch((e) => setError(e.message));
  }, [id]);

  // Read each new question aloud
  useEffect(() => {
    if (question) speak(question.text);
    return stopSpeaking;
  }, [question?.id, speak, stopSpeaking]);

  function record() {
    stopSpeaking(); // so the mic doesn't pick up the question
    setTranscript("");
    setError("");
    lastAudio.current = null;
    recorder.start();
  }

  function next() {
    setTranscript("");
    setError("");
    lastAudio.current = null;
    setIndex(index + 1);
  }

  if (!question) {
    return (
      <main>
        <ErrorBanner message={error} />
        <p role="status">{error ? "" : "Loading interview..."}</p>
      </main>
    );
  }

  const status = recorder.recording ? "Listening"
    : processing ? "Processing"
    : speaking ? "Speaking"
    : "Ready";
  const isLast = index === session.questions.length - 1;
  const time = `${Math.floor(recorder.seconds / 60)}:${String(recorder.seconds % 60).padStart(2, "0")}`;

  return (
    <main>
      <div className="row">
        <h1>Question {index + 1} of {session.questions.length}</h1>
        <StatusBadge status={status} />
      </div>
      <progress value={index + 1} max={session.questions.length} />

      <p className="tags">{question.topic}, {question.difficulty}</p>
      <p className="question">{question.text}</p>
      <button type="button" className="link" disabled={recorder.recording}
        onClick={() => speak(question.text)}>
        Repeat question
      </button>

      <div className="mic-area">
        {/* --level drives the size of the ring while you speak */}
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
        onRetry={error && lastAudio.current ? () => transcribe(lastAudio.current) : null} />

      {transcript && (
        <section>
          <h2>Your answer</h2>
          <p className="transcript">{transcript}</p>
          {!isLast && <button type="button" onClick={next}>Next question</button>}
        </section>
      )}
    </main>
  );
}