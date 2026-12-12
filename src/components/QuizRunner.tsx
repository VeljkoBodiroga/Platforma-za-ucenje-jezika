// ============================================================
// PUTANJA U PROJEKTU: src/components/QuizRunner.tsx
// ============================================================
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  expectedAnswer,
  isCorrect,
  PASS_PERCENT,
  type AnswerValue,
  type QuizQuestion,
} from "@/lib/quiz";
import { FillBlank } from "./questions/FillBlank";
import { Matching } from "./questions/Matching";
import { AudioQuestion } from "./questions/AudioQuestion";
import { PronounceQuestion } from "./questions/PronounceQuestion";

type Props = {
  lessonId: string;
  levelId: string;
  levelPosition: number;
  levelTitle: string;
  questions: QuizQuestion[];
};

type SubmitResult = {
  score: number;
  correctCount: number;
  total: number;
  passed: boolean;
  passPercent: number;
  lessonCompleted: boolean;
  nextLevelId: string | null;
};

export function QuizRunner({
  lessonId,
  levelId,
  levelPosition,
  levelTitle,
  questions,
}: Props) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);

  const question = questions[index];
  const total = questions.length;
  const value = answers[question.id] ?? null;
  const answered =
    value !== null && (typeof value !== "string" || value.trim().length > 0);
  const correct = isCorrect(question, value);

  function setValue(next: AnswerValue) {
    if (checked) return;
    setAnswers((prev) => ({ ...prev, [question.id]: next }));
  }

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/levels/${levelId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: questions.map((item) => ({
            questionId: item.id,
            value: answers[item.id] ?? null,
          })),
        }),
      });

      const data = (await res.json()) as SubmitResult & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Rezultat nije sačuvan.");
        return;
      }
      setResult(data);
    } catch {
      setError("Rezultat nije sačuvan. Proveri da li je server pokrenut.");
    } finally {
      setBusy(false);
    }
  }

  function next() {
    if (!checked) {
      setChecked(true);
      return;
    }
    setChecked(false);
    if (index + 1 < total) {
      setIndex(index + 1);
    } else {
      void submit();
    }
  }

  function restart() {
    setAnswers({});
    setIndex(0);
    setChecked(false);
    setResult(null);
    setError(null);
  }

  if (result) {
    return (
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          {levelTitle}
        </p>
        <p className="mt-2 text-6xl font-extrabold text-red-600">{result.score}%</p>
        <p className="mt-1 text-sm text-slate-500">
          {result.correctCount} od {result.total} tačnih
        </p>

        <p
          className={
            "mt-6 rounded-2xl px-4 py-3 text-lg font-extrabold " +
            (result.passed ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700")
          }
        >
          {result.passed
            ? "Položeno! Sledeći nivo je otključan."
            : `Potrebno je ${result.passPercent}% za sledeći nivo.`}
        </p>

        {result.lessonCompleted && (
          <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            Cela lekcija je završena - otključana je sledeća lekcija.
          </p>
        )}

        {error && <p className="mt-3 text-sm text-amber-700">{error}</p>}

        <div className="mt-8 flex flex-col gap-3">
          {result.passed && result.nextLevelId && (
            <Link
              href={`/lessons/${lessonId}/levels/${result.nextLevelId}`}
              className="rounded-2xl bg-red-600 px-6 py-3 font-extrabold text-white shadow-[0_4px_0_#991b1b] active:translate-y-[2px] active:shadow-[0_2px_0_#991b1b]"
            >
              Sledeći nivo
            </Link>
          )}
          <button
            onClick={restart}
            className="rounded-2xl border-2 border-red-600 bg-white px-6 py-3 font-extrabold text-red-600"
          >
            Ponovi nivo
          </button>
          <Link
            href={`/lessons/${lessonId}`}
            className="rounded-2xl px-6 py-3 font-bold text-slate-500"
          >
            Nazad na nivoe
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-44">
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-500">
          <Link href={`/lessons/${lessonId}`} className="text-red-600">
            ← Nivoi
          </Link>
          <span>
            Nivo {levelPosition} · pitanje {index + 1}/{total}
          </span>
        </div>
        <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-red-600 transition-all"
            style={{ width: `${Math.round(((index + (checked ? 1 : 0)) / total) * 100)}%` }}
          />
        </div>
      </div>

      <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-lg font-bold text-slate-800">{question.text}</p>

        <div className="mt-5">
          {question.type === "fill" && (
            <FillBlank question={question} value={value} onChange={setValue} disabled={checked} />
          )}
          {question.type === "match" && (
            <Matching question={question} value={value} onChange={setValue} disabled={checked} />
          )}
          {question.type === "audio" && (
            <AudioQuestion question={question} value={value} onChange={setValue} disabled={checked} />
          )}
          {question.type === "pronounce" && (
            <PronounceQuestion
              question={question}
              value={value}
              onChange={setValue}
              disabled={checked}
            />
          )}
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-amber-700">{error}</p>}

      <div className="fixed inset-x-0 bottom-0 border-t-2 border-slate-200 bg-white">
        <div className="mx-auto max-w-2xl p-4">
          {checked && (
            <div
              className={
                "mb-3 rounded-2xl px-4 py-3 " +
                (correct ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800")
              }
            >
              <p className="font-extrabold">{correct ? "Tačno!" : "Netačno"}</p>
              <p className="mt-1 text-sm">
                Tačan odgovor:{" "}
                <span className="font-semibold">{expectedAnswer(question)}</span>
              </p>
            </div>
          )}

          <button
            onClick={next}
            disabled={!answered || busy}
            className="w-full rounded-2xl bg-red-600 px-6 py-4 text-lg font-extrabold text-white shadow-[0_4px_0_#991b1b] transition active:translate-y-[2px] active:shadow-[0_2px_0_#991b1b] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-[0_4px_0_#cbd5e1]"
          >
            {busy ? "Računam..." : checked && index + 1 === total ? "Završi nivo" : "Dalje"}
          </button>
        </div>
      </div>

      <p className="mt-2 text-center text-xs text-slate-400">
        Potrebno {PASS_PERCENT}% za sledeći nivo
      </p>
    </div>
  );
}
