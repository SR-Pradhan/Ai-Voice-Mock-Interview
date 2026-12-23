// Text to speech using the browser's built-in voice
import { useCallback, useRef, useState } from "react";

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const current = useRef(null); // the utterance we care about

  const stop = useCallback(() => {
    current.current = null;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return; // question stays readable on screen
    window.speechSynthesis.cancel(); // never overlap two questions

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    current.current = utterance;

    // Ignore events from an older, cancelled utterance
    const set = (value) => () => {
      if (current.current === utterance) setSpeaking(value);
    };
    utterance.onstart = set(true); // only if the browser really plays it
    utterance.onend = set(false);
    utterance.onerror = set(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  return { speaking, speak, stop };
}