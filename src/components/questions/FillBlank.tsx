// ============================================================
// PUTANJA U PROJEKTU: src/components/questions/FillBlank.tsx
// ============================================================
"use client";

import type { AnswerValue, QuizQuestion } from "@/lib/quiz";

type Props = {
  question: QuizQuestion;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  disabled: boolean;
};

export function FillBlank({ question, value, onChange, disabled }: Props) {
  const selected = typeof value === "string" ? value : "";

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {question.options.map((option) => {
        const isSelected = selected === option;
        return (
          <button
            key={option}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option)}
            className={
              "rounded-2xl border-2 px-4 py-3 text-left font-bold transition " +
              (isSelected
                ? disabled
                  ? "border-slate-400 bg-slate-100 text-slate-600"
                  : "border-red-600 bg-red-50 text-red-700"
                : "border-slate-200 bg-white text-slate-700 hover:border-red-300")
            }
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
