"use client";

import { useMemo, useState } from "react";
import type { QuizQuestion } from "@/lib/learning-missions";

/**
 * Multiple-choice knowledge check with instant per-question feedback.
 * Each answer locks once chosen (retake to try again); the score is
 * reported via onComplete when every question has been answered.
 */
export default function KnowledgeCheck({
  questions,
  accent,
  bestScore,
  onComplete,
}: {
  questions: QuizQuestion[];
  accent: string;
  bestScore: number | null;
  onComplete: (score: number, total: number) => void;
}) {
  const [answers, setAnswers] = useState<(number | null)[]>(
    () => questions.map(() => null),
  );
  const answered = answers.filter((a) => a !== null).length;
  const score = useMemo(
    () =>
      answers.reduce<number>(
        (sum, a, i) => sum + (a === questions[i].answer ? 1 : 0),
        0,
      ),
    [answers, questions],
  );
  const finished = answered === questions.length;

  const choose = (qi: number, oi: number) => {
    if (answers[qi] !== null) return; // locked — instant feedback already shown
    const next = [...answers];
    next[qi] = oi;
    setAnswers(next);
    if (next.every((a) => a !== null)) {
      const finalScore = next.reduce<number>(
        (sum, a, i) => sum + (a === questions[i].answer ? 1 : 0),
        0,
      );
      onComplete(finalScore, questions.length);
    }
  };

  const retake = () => setAnswers(questions.map(() => null));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist-500">
          {answered}/{questions.length} answered
        </p>
        {bestScore !== null && (
          <span className="rounded-full border border-phosphor-500/40 bg-phosphor-500/10 px-2.5 py-0.5 font-mono text-xs text-phosphor-300">
            Best score: {bestScore}/{questions.length}
          </span>
        )}
      </div>

      <div className="mt-6 space-y-8">
        {questions.map((q, qi) => {
          const chosen = answers[qi];
          const correct = chosen !== null && chosen === q.answer;
          return (
            <fieldset key={qi}>
              <legend className="font-display text-lg font-bold text-mist-100">
                <span className="mr-2 font-mono text-sm" style={{ color: accent }}>
                  Q{qi + 1}
                </span>
                {q.question}
              </legend>
              <div className="mt-3 grid gap-2">
                {q.options.map((option, oi) => {
                  const isChosen = chosen === oi;
                  const isAnswer = q.answer === oi;
                  const revealed = chosen !== null;
                  const cls = revealed
                    ? isAnswer
                      ? "border-phosphor-500/70 bg-phosphor-500/10 text-mist-100"
                      : isChosen
                        ? "border-red-500/60 bg-red-500/10 text-mist-100"
                        : "border-ink-600/70 bg-ink-900/50 text-mist-500"
                    : "border-ink-600/80 bg-ink-900/60 text-mist-300 hover:border-phosphor-500/50 hover:text-mist-100";
                  return (
                    <label
                      key={oi}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition motion-reduce:transition-none ${cls} ${
                        revealed ? "cursor-default" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name={`quiz-q${qi}`}
                        value={oi}
                        checked={isChosen}
                        onChange={() => choose(qi, oi)}
                        className="mt-0.5 shrink-0 accent-emerald-400"
                      />
                      <span className="flex-1">{option}</span>
                      {revealed && isAnswer && (
                        <span className="font-mono text-xs text-phosphor-300">
                          correct
                        </span>
                      )}
                      {revealed && isChosen && !isAnswer && (
                        <span className="font-mono text-xs text-red-300">
                          your pick
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
              {chosen !== null && (
                <p
                  aria-live="polite"
                  className={`mt-3 rounded-xl border px-4 py-3 text-sm leading-relaxed ${
                    correct
                      ? "border-phosphor-500/40 bg-phosphor-500/5 text-mist-300"
                      : "border-amber2-500/40 bg-amber2-500/5 text-mist-300"
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                      correct ? "text-phosphor-300" : "text-amber2-300"
                    }`}
                  >
                    {correct ? "Correct. " : "Not quite. "}
                  </span>
                  {q.explanation}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>

      {finished && (
        <div
          aria-live="polite"
          className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-phosphor-500/40 bg-phosphor-500/5 px-5 py-4"
        >
          <p className="font-display text-lg font-bold text-mist-100">
            Score: {score}/{questions.length}
            <span className="ml-2 text-sm font-normal text-mist-300">
              {score === questions.length
                ? "Perfect run — mission knowledge locked in."
                : score >= Math.ceil(questions.length / 2)
                  ? "Solid. Re-read the explanations above for the gaps."
                  : "Good start — revisit the steps, then retake."}
            </span>
          </p>
          <button type="button" onClick={retake} className="btn-ghost ml-auto">
            Retake check
          </button>
        </div>
      )}
    </div>
  );
}
