// Records the microphone and reports a live volume level
import { useCallback, useEffect, useRef, useState } from "react";

const MAX_SECONDS = 120;

// Friendly recovery advice for each kind of microphone error
const MESSAGES = {
  NotAllowedError: "Microphone blocked. Allow it from the icon in the address bar, then try again.",
  NotFoundError: "No microphone found. Plug one in, then try again.",
  NotReadableError: "The microphone is busy. Close other apps using it, then try again.",
};

export function useRecorder(onRecorded) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0); // 0 to 1
  const [error, setError] = useState("");

  const recorder = useRef(null);
  const starting = useRef(false); // blocks double clicks
  const mounted = useRef(true);
  const callback = useRef(onRecorded);
  callback.current = onRecorded; // always call the latest version

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  const start = useCallback(async () => {
    if (starting.current || recorder.current?.state === "recording") return;
    starting.current = true;
    setError("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // The user may have left while the permission popup was open
      if (!mounted.current) return stream.getTracks().forEach((t) => t.stop());

      const media = new MediaRecorder(stream);
      const chunks = [];
      const startedAt = Date.now();

      // Measure loudness for the animated ring around the mic
      const audio = new AudioContext();
      const analyser = audio.createAnalyser();
      audio.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      let activeFrames = 0;

      const timer = setInterval(() => {
        analyser.getFloatTimeDomainData(samples);

        const peak = Math.max(...samples.map((s) => Math.abs(s)));
        const rms = Math.sqrt(
          samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length
        );

        // Require meaningful audio activity across at least two samples.
        if (rms > 0.015) activeFrames += 1;

        setLevel(Math.min(peak * 2, 1));

        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        setSeconds(elapsed);
        if (elapsed >= MAX_SECONDS) stop();
      }, 100);

      media.ondataavailable = (event) => chunks.push(event.data);
      media.onstop = () => {
        clearInterval(timer);
        audio.close();
        stream.getTracks().forEach((t) => t.stop()); // turns the mic light off
        if (!mounted.current) return;
        setRecording(false);
        setLevel(0);
        const duration = Math.round((Date.now() - startedAt) / 1000);
        callback.current(
          new Blob(chunks, { type: media.mimeType }),
          duration,
          activeFrames >= 2
        );
      };

      recorder.current = media;
      media.start();
      setSeconds(0);
      setRecording(true);
    } catch (e) {
      setError(MESSAGES[e.name] || "Could not start recording in this browser.");
    } finally {
      starting.current = false;
    }
  }, [stop]);

  // Leaving the page must release the microphone
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stop();
    };
  }, [stop]);

  return { recording, seconds, level, error, start, stop };
}