"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import CopyButton from "@/components/CopyButton";
import {
  LEARNING_MISSIONS,
  type LearningMission,
  type LearnStep,
} from "@/lib/learning-missions";
import KnowledgeCheck from "./KnowledgeCheck";
import ProgressRing from "./ProgressRing";
import {
  isMissionComplete,
  missionPercent,
  useLearningProgress,
} from "./progress";

/**
 * Interactive step viewer for one learning mission: step list, prev/next,
 * mark-complete, knowledge check as the final stage, completion state.
 * Stage index runs 0..steps.length, where steps.length is the quiz.
 */
export default function MissionViewer({
  mission,
}: {
  mission: LearningMission;
}) {
  const { progress, ready, syncState, configured, signedIn, update, reset } =
    useLearningProgress();
  const entry = progress[mission.slug];
  const completed = useMemo(
    () => new Set(entry?.completedSteps ?? []),
    [entry?.completedSteps],
  );
  const quizStage = mission.steps.length;
  const [stage, setStage] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resumedRef = useRef(false);

  /* Resume at the first incomplete step once local progress is known. */
  useEffect(() => {
    if (!ready || resumedRef.current) return;
    resumedRef.current = true;
    const done = new Set(progress[mission.slug]?.completedSteps ?? []);
    const firstOpen = mission.steps.findIndex((_, i) => !done.has(i));
    if (firstOpen > 0) setStage(firstOpen);
    else if (firstOpen === -1 && done.size > 0) setStage(quizStage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const goTo = (next: number) => {
    const clamped = Math.min(quizStage, Math.max(0, next));
    setStage(clamped);
    // Move focus to the new heading so keyboard/screen-reader users
    // land on the content they just navigated to.
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const toggleStep = (i: number) => {
    update(mission.slug, (prev) => ({
      ...prev,
      completedSteps: prev.completedSteps.includes(i)
        ? prev.completedSteps.filter((n) => n !== i)
        : [...prev.completedSteps, i],
    }));
  };

  const completeAndContinue = () => {
    if (stage < quizStage && !completed.has(stage)) toggleStep(stage);
    goTo(stage + 1);
  };

  const recordQuiz = (score: number, total: number) => {
    update(mission.slug, (prev) => ({
      ...prev,
      quizScore: Math.max(prev.quizScore ?? 0, score),
      quizTotal: total,
    }));
  };

  const percent = missionPercent(entry, mission.steps.length);
  const complete = isMissionComplete(entry, mission.steps.length);
  const nextMission =
    LEARNING_MISSIONS[
      (LEARNING_MISSIONS.findIndex((m) => m.slug === mission.slug) + 1) %
        LEARNING_MISSIONS.length
    ];
  const step: LearnStep | undefined = mission.steps[stage];

  const syncNote = !configured
    ? "Progress is saved on this device."
    : signedIn
      ? syncState === "synced"
        ? "Progress synced to your account."
        : syncState === "syncing"
          ? "Syncing progress…"
          : syncState === "unavailable"
            ? "Account sync unavailable right now — progress is saved on this device."
            : "Progress is saved on this device."
      : "Progress is saved on this device. Sign in to sync it to your account.";

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      {/* ── Step list ─────────────────────────────────────────────── */}
      <nav aria-label="Mission steps" className="lg:sticky lg:top-24 lg:self-start">
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-3 px-1">
            {ready ? (
              <ProgressRing percent={percent} accent={mission.accent} size={48} />
            ) : (
              <span className="skeleton h-12 w-12 rounded-full" aria-hidden="true" />
            )}
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist-500">
                Mission progress
              </p>
              <p className="text-sm text-mist-300" aria-live="polite">
                {ready
                  ? `${completed.size}/${mission.steps.length} steps${
                      entry?.quizScore !== null && entry?.quizScore !== undefined
                        ? ` · quiz ${entry.quizScore}/${entry.quizTotal ?? mission.quiz.length}`
                        : ""
                    }`
                  : "Loading your progress…"}
              </p>
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={ready ? percent : 0}
            aria-label={`${mission.title} completion`}
            className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink-700"
          >
            <div
              className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500"
              style={{ width: `${ready ? percent : 0}%`, background: mission.accent }}
            />
          </div>

          <ol className="mt-4 space-y-1">
            {mission.steps.map((s, i) => {
              const done = completed.has(i);
              const current = stage === i;
              return (
                <li key={s.heading}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={current ? "step" : undefined}
                    className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition motion-reduce:transition-none ${
                      current
                        ? "bg-ink-700/70 text-mist-100"
                        : "text-mist-300 hover:bg-ink-800/70 hover:text-mist-100"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] ${
                        done
                          ? "border-phosphor-500/70 bg-phosphor-500/15 text-phosphor-300"
                          : "border-ink-500 text-mist-500"
                      }`}
                    >
                      {done ? "✓" : i + 1}
                    </span>
                    <span className="flex-1 leading-snug">{s.heading}</span>
                    {done && <span className="sr-only">(completed)</span>}
                  </button>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={() => goTo(quizStage)}
                aria-current={stage === quizStage ? "step" : undefined}
                className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition motion-reduce:transition-none ${
                  stage === quizStage
                    ? "bg-ink-700/70 text-mist-100"
                    : "text-mist-300 hover:bg-ink-800/70 hover:text-mist-100"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] ${
                    entry?.quizScore !== null && entry?.quizScore !== undefined
                      ? "border-phosphor-500/70 bg-phosphor-500/15 text-phosphor-300"
                      : "border-ink-500 text-mist-500"
                  }`}
                >
                  {entry?.quizScore !== null && entry?.quizScore !== undefined
                    ? "✓"
                    : "?"}
                </span>
                <span className="flex-1 leading-snug">
                  Knowledge check
                  <span className="block font-mono text-[11px] text-mist-500">
                    {mission.quiz.length} questions
                  </span>
                </span>
              </button>
            </li>
          </ol>

          <p className="mt-4 px-1 text-xs leading-relaxed text-mist-500">
            {syncNote}{" "}
            {configured && !signedIn && (
              <Link href="/login" className="text-phosphor-300 underline-offset-4 hover:underline">
                Sign in
              </Link>
            )}
          </p>
          {ready && percent > 0 && (
            <div className="mt-2 px-1">
              {confirmReset ? (
                <span className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-mist-300">Reset this mission?</span>
                  <button
                    type="button"
                    className="font-mono text-red-300 underline-offset-4 hover:underline"
                    onClick={() => {
                      reset(mission.slug);
                      setConfirmReset(false);
                      setStage(0);
                    }}
                  >
                    Yes, reset
                  </button>
                  <button
                    type="button"
                    className="font-mono text-mist-300 underline-offset-4 hover:underline"
                    onClick={() => setConfirmReset(false)}
                  >
                    Keep progress
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  className="font-mono text-xs text-mist-500 underline-offset-4 hover:text-mist-300 hover:underline"
                  onClick={() => setConfirmReset(true)}
                >
                  Reset progress
                </button>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* ── Stage content ─────────────────────────────────────────── */}
      <div className="min-w-0">
        {complete && (
          <div
            aria-live="polite"
            className="mb-6 rounded-2xl border border-phosphor-500/50 bg-phosphor-500/10 px-5 py-4"
          >
            <p className="font-display text-lg font-bold text-mist-100">
              ✓ Mission complete — {mission.title}
            </p>
            <p className="mt-1 text-sm text-mist-300">
              All {mission.steps.length} steps done and knowledge check scored{" "}
              {entry?.quizScore}/{entry?.quizTotal ?? mission.quiz.length}.
              Next up:{" "}
              <Link
                href={`/missions/learn/${nextMission.slug}`}
                className="text-phosphor-300 underline-offset-4 hover:underline"
              >
                {nextMission.title}
              </Link>{" "}
              — or put the skills to work in the{" "}
              <Link
                href="/missions#planner"
                className="text-phosphor-300 underline-offset-4 hover:underline"
              >
                Mission Planner
              </Link>
              .
            </p>
          </div>
        )}

        {step ? (
          <article className="glass rounded-2xl p-5 sm:p-8">
            <p
              className="font-mono text-xs uppercase tracking-[0.24em]"
              style={{ color: mission.accent }}
            >
              Step {stage + 1} of {mission.steps.length}
            </p>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="heading mt-2 text-3xl outline-none"
            >
              {step.heading}
            </h2>
            {step.explanation.split("\n\n").map((para, i) => (
              <p key={i} className="mt-4 leading-relaxed text-mist-300">
                {para}
              </p>
            ))}

            <div className="mt-6 rounded-2xl border border-ink-600/70 bg-ink-900/60 p-5">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-mist-500">
                Key points
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-mist-300">
                {step.keyPoints.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <span aria-hidden="true" style={{ color: mission.accent }}>
                      ▸
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {step.example && (
              <figure className="mt-6">
                <div className="overflow-hidden rounded-2xl border border-ink-600/70 bg-ink-950/90 shadow-terminal">
                  <div className="flex items-center gap-3 border-b border-ink-700/80 bg-gradient-to-b from-ink-800/90 to-ink-850/90 px-4 py-2.5">
                    <span className="flex gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber2-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-phosphor-500/80" />
                    </span>
                    <span className="truncate font-mono text-[11px] text-mist-300">
                      {step.example.title}
                    </span>
                    <span className="ml-auto shrink-0">
                      <CopyButton text={step.example.code} />
                    </span>
                  </div>
                  <pre className="overflow-x-auto px-5 py-4 font-mono text-[13px] leading-relaxed text-mist-100">
                    <code>{step.example.code}</code>
                  </pre>
                </div>
                {step.example.note && (
                  <figcaption className="mt-2.5 text-sm leading-relaxed text-mist-500">
                    {step.example.note}
                  </figcaption>
                )}
              </figure>
            )}

            {step.tools && step.tools.length > 0 && (
              <div className="mt-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-mist-500">
                  In the atlas
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {step.tools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      className="card-sheen glass group rounded-2xl p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      <span className="font-display font-bold text-mist-100">
                        {tool.name}{" "}
                        <span className="font-mono text-xs text-phosphor-300">
                          /tools/{tool.slug} →
                        </span>
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-mist-300">
                        {tool.note}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {step.links && step.links.length > 0 && (
              <div className="mt-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-mist-500">
                  Go deeper
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {step.links.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-signal-300 underline-offset-4 hover:underline"
                      >
                        {link.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-ink-700/80 pt-6">
              <button
                type="button"
                onClick={() => goTo(stage - 1)}
                disabled={stage === 0}
                className="btn-ghost disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() => toggleStep(stage)}
                aria-pressed={completed.has(stage)}
                className="btn-ghost"
              >
                {completed.has(stage) ? "✓ Completed — undo" : "Mark complete"}
              </button>
              <button
                type="button"
                onClick={completeAndContinue}
                className="btn-primary ml-auto"
              >
                {stage === quizStage - 1
                  ? "Complete & take the check →"
                  : "Complete & continue →"}
              </button>
            </div>
          </article>
        ) : (
          <article className="glass rounded-2xl p-5 sm:p-8">
            <p
              className="font-mono text-xs uppercase tracking-[0.24em]"
              style={{ color: mission.accent }}
            >
              Final stage
            </p>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="heading mt-2 text-3xl outline-none"
            >
              Knowledge check
            </h2>
            <p className="mt-3 leading-relaxed text-mist-300">
              {mission.quiz.length} questions, instant feedback. Each answer
              locks once chosen — retake the whole check any time. Your best
              score is what gets saved.
            </p>
            <div className="mt-6">
              <KnowledgeCheck
                questions={mission.quiz}
                accent={mission.accent}
                bestScore={entry?.quizScore ?? null}
                onComplete={recordQuiz}
              />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-ink-700/80 pt-6">
              <button
                type="button"
                onClick={() => goTo(quizStage - 1)}
                className="btn-ghost"
              >
                ← Back to last step
              </button>
              <Link href="/missions/learn" className="btn-ghost ml-auto">
                All learning missions
              </Link>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
