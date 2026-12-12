// ============================================================
// PUTANJA U PROJEKTU: src/components/questions/Matching.tsx
// ============================================================
"use client";

import { useMemo, useState } from "react";
import type { AnswerValue, QuizQuestion } from "@/lib/quiz";

type Props = {
  question: QuizQuestion;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  disabled: boolean;
};

// Leva kolona je uvek u istom redu, desna se mesa pri svakom prikazu.
function shuffle(list: string[], seed: string): string[] {
  const copy = [...list];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 100000;
  }
  for (let i = copy.length - 1; i > 0; i -= 1) {
    hash = (hash * 1103515245 + 12345) % 2147483647;
    const j = Math.abs(hash) % (i + 1);
    const temporary = copy[i];
    copy[i] = copy[j];
    copy[j] = temporary;
  }
  return copy;
}

export function Matching({ question, value, onChange, disabled }: Props) {
  const pairs = question.data.pairs ?? [];
  const left = pairs.map((pair) => pair.left);
  const right = useMemo(
    () => shuffle(pairs.map((pair) => pair.right), question.id),
    [question.id, pairs],
  );

  const chosen = Array.isArray(value) ? value : [];
  const [activeLeft, setActiveLeft] = useState<number | null>(null);

  function pickRight(option: string) {
    if (disabled || activeLeft === null) return;
    const next = [...chosen];
    while (next.length < left.length) next.push("");
    next[activeLeft] = option;
    onChange(next);
    setActiveLeft(null);
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-3">
        {left.map((item, index) => {
          const matched = chosen[index] ?? "";
          return (
            <button
              key={item}
              type="button"
              disabled={disabled}
              onClick={() => setActiveLeft(index)}
              className={
                "w-full rounded-2xl border-2 px-3 py-3 text-left font-bold transition " +
                (activeLeft === index
                  ? "border-red-600 bg-red-50 text-red-700"
                  : matched
                    ? "border-slate-400 bg-slate-50 text-slate-700"
                    : "border-slate-200 bg-white text-slate-700")
              }
            >
              {item}
              {matched && (
                <span className="mt-1 block text-xs font-semibold text-slate-500">
                  → {matched}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {right.map((option) => (
          <button
            key={option}
            type="button"
            disabled={disabled}
            onClick={() => pickRight(option)}
            className={
              "w-full rounded-2xl border-2 px-3 py-3 text-left font-bold transition " +
              (chosen.includes(option)
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-slate-200 bg-white text-slate-700 hover:border-red-300")
            }
          >
            {option}
          </button>
        ))}
      </div>

      <p className="col-span-2 text-xs text-slate-400">
        Klikni reč levo, pa njen prevod desno.
      </p>
    </div>
  );
}
