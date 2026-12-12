// ============================================================
// PUTANJA U PROJEKTU: src/components/questions/PronounceQuestion.tsx
// ============================================================
"use client";

import { useEffect, useRef, useState } from "react";
import type { AnswerValue, QuizQuestion } from "@/lib/quiz";

type Props = {
  question: QuizQuestion;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  disabled: boolean;
};

type RecognitionEvent = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => RecognitionLike;
  webkitSpeechRecognition?: new () => RecognitionLike;
};

export function PronounceQuestion({ question, value, onChange, disabled }: Props) {
  const sentence = question.data.sentence ?? question.correctAnswer;
  const transcript = typeof value === "string" ? value : "";
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<RecognitionLike | null>(null);

  useEffect(() => {
    const speechWindow = window as SpeechWindow;
    setSupported(Boolean(speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition));
    return () => {
      recognitionRef.current?.stop();
      window.speechSynthesis.cancel();
    };
  }, []);

  function listen() {
    if (disabled) return;
    const speechWindow = window as SpeechWindow;
    const Ctor = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Ctor) {
      setSupported(false);
      return;
    }

    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;
    recognition.onresult = (event: RecognitionEvent) => {
      onChange(event.results[0]?.[0]?.transcript ?? "");
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  function speak() {
    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div>
      <div className="mb-4 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4">
        <p className="text-xl font-extrabold text-slate-800">{sentence}</p>
        <button type="button" onClick={speak} className="mt-2 text-sm font-semibold text-red-600">
          Pusti kako zvuči
        </button>
      </div>

      {supported ? (
        <button
          type="button"
          onClick={listen}
          disabled={disabled || listening}
          className={
            "w-full rounded-2xl px-4 py-4 text-lg font-extrabold text-white " +
            (listening
              ? "bg-red-400"
              : "bg-red-600 shadow-[0_4px_0_#991b1b] active:translate-y-[2px] active:shadow-[0_2px_0_#991b1b]")
          }
        >
          {listening ? "Slušam..." : "Snimi izgovor"}
        </button>
      ) : (
        <input
          value={transcript}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Pregledač ne podržava prepoznavanje govora - otkucaj rečenicu"
          className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3"
        />
      )}

      {transcript && (
        <p className="mt-3 text-sm text-slate-600">
          Prepoznato: <span className="font-semibold">{transcript}</span>
        </p>
      )}
    </div>
  );
}
