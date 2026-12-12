
"use client";

import { useEffect, useMemo, useState } from "react";
import type { AnswerValue, QuizQuestion } from "@/lib/quiz";

type Props = {
  question: QuizQuestion;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  disabled: boolean;
};

// Audio se pušta kroz govor pregledača (Web Speech API), pa nisu potrebni audio fajlovi.
export function AudioQuestion({ question, value, onChange, disabled }: Props) {
  const sentence = question.data.sentence ?? question.correctAnswer;
  const tokens = useMemo(() => {
    if (question.data.tokens && question.data.tokens.length > 0) return question.data.tokens;
    return sentence.split(" ");
  }, [question.data.tokens, sentence]);

  // value je niz izabranih reci, cuvamo indekse da se ista rec moze ponoviti
  const used = Array.isArray(value) ? value : [];
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") window.speechSynthesis.cancel();
    };
  }, []);

  function speak() {
    if (typeof window === "undefined") return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function addToken(tokenIndex: number) {
    if (disabled) return;
    onChange([...used, String(tokenIndex)]);
  }

  function removeAt(position: number) {
    if (disabled) return;
    const next = [...used];
    next.splice(position, 1);
    onChange(next);
  }

  return (
    <div>
      <button
        type="button"
        onClick={speak}
        className="mb-4 flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-red-600 bg-red-50 px-4 py-4 text-lg font-extrabold text-red-700"
      >
        <span aria-hidden>{speaking ? "🔊" : "▶️"}</span>
        {speaking ? "Pušta se..." : "Pusti rečenicu"}
      </button>

      <div className="mb-4 min-h-16 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-3">
        {used.length === 0 ? (
          <p className="text-sm text-slate-400">Ovde se slaže rečenica.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {used.map((entry, position) => (
              <button
                key={`${entry}-${position}`}
                type="button"
                disabled={disabled}
                onClick={() => removeAt(position)}
                className="rounded-xl bg-white px-3 py-1 font-bold text-slate-700 shadow-sm"
              >
                {tokens[Number(entry)] ?? ""}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {tokens.map((token, tokenIndex) => {
          const isUsed = used.includes(String(tokenIndex));
          return (
            <button
              key={`${token}-${tokenIndex}`}
              type="button"
              disabled={disabled || isUsed}
              onClick={() => addToken(tokenIndex)}
              className={
                "rounded-xl border-2 px-3 py-2 font-bold transition " +
                (isUsed
                  ? "border-slate-200 bg-slate-100 text-slate-300"
                  : "border-slate-200 bg-white text-slate-700 hover:border-red-300")
              }
            >
              {token}
            </button>
          );
        })}
      </div>
    </div>
  );
}
