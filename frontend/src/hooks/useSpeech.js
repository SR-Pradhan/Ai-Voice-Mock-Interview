// Text to speech, using the clearest English voice the browser has
import { useCallback, useEffect, useRef, useState } from "react";

const PREFERRED = ["Google US English", "Samantha", "Google UK English Female"];

function pickVoice() {
  const voices = window.speechSynthesis.getVoices();
  for (const name of PREFERRED) {
    const match = voices.find((v) => v.name === name);
    if (match) return match;
  }
  return voices.find((v) => v.lang === "en-US"); // may be undefined: browser default
}

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const current = useRef(null);

  // Asking early makes the browser load its voice list
  useEffect(() => {
    window.speechSynthesis?.getVoices();
  }, []);

  const stop = useCallback(() => {
    current.current = null;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return; // question stays readable on screen
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = "en-US";
    utterance.rate = 0.92; // slightly slower is easier to follow
    current.current = utterance;

    const set = (value) => () => {
      if (current.current === utterance) setSpeaking(value);
    };
    utterance.onstart = set(true);
    utterance.onend = set(false);
    utterance.onerror = set(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  return { speaking, speak, stop };
}