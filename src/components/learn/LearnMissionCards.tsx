"use client";

import Link from "next/link";
import { LEARNING_MISSIONS } from "@/lib/learning-missions";
import ProgressRing from "./ProgressRing";
import {
  isMissionComplete,
  missionPercent,
  useLearningProgress,
} from "./progress";

/**
 * Mission cards with live progress. Used full-size on /missions/learn and
 * compact on the /missions hub. Renders immediately (server HTML); the
 * progress area shows a skeleton until localStorage has been read so a
 * returning learner never sees a false 0%.
 */
export default function LearnMissionCards({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { progress, ready } = useLearningProgress();

  if (LEARNING_MISSIONS.length === 0) {
    return (
      <div className="glass rounded-2xl p-8 text-center text-mist-300">
        No learning missions are published yet — check back soon.
      </div>
    );
  }

  return (
    <div
      className={`grid gap-4 ${compact ? "sm:grid-cols-2" : "md:grid-cols-2"}`}
    >
      {LEARNING_MISSIONS.map((mission) => {
        const entry = progress[mission.slug];
        const percent = missionPercent(entry, mission.steps.length);
        const complete = isMissionComplete(entry, mission.steps.length);
        const started = percent > 0;
        const cta = complete
          ? "Review mission"
          : started
            ? "Continue mission"
            : "Start mission";
        return (
          <article
            key={mission.slug}
            className="card-sheen glass group flex flex-col rounded-2xl p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6"
          >
            <div className="flex items-start gap-4">
              <div className="min-w-0 flex-1">
                <p
                  className="font-mono text-[11px] uppercase tracking-[0.24em]"
                  style={{ color: mission.accent }}
                >
                  {mission.difficulty} · ~{mission.minutes} min ·{" "}
                  {mission.steps.length} steps
                </p>
                <h3 className="heading mt-1.5 text-2xl">{mission.title}</h3>
                <p className="mt-0.5 font-mono text-xs text-mist-500">
                  {mission.tagline}
                </p>
              </div>
              {ready ? (
                started ? (
                  <ProgressRing percent={percent} accent={mission.accent} />
                ) : null
              ) : (
                <span className="skeleton h-14 w-14 shrink-0 rounded-full" aria-hidden="true" />
              )}
            </div>

            {!compact && (
              <>
                <p className="mt-3 text-sm leading-relaxed text-mist-300">
                  {mission.description}
                </p>
                <ul className="mt-4 space-y-1.5 text-sm text-mist-300">
                  {mission.objectives.slice(0, 3).map((o) => (
                    <li key={o} className="flex gap-2">
                      <span aria-hidden="true" style={{ color: mission.accent }}>
                        ▸
                      </span>
                      <span>{o}</span>
                    </li>
                  ))}
                  {mission.objectives.length > 3 && (
                    <li className="pl-4 font-mono text-xs text-mist-500">
                      +{mission.objectives.length - 3} more objectives
                    </li>
                  )}
                </ul>
              </>
            )}

            <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
              <Link
                href={`/missions/learn/${mission.slug}`}
                className="btn-primary"
                aria-label={`${cta}: ${mission.title}`}
              >
                {cta} →
              </Link>
              {ready && complete && (
                <span className="rounded-full border border-phosphor-500/40 bg-phosphor-500/10 px-2.5 py-1 font-mono text-xs text-phosphor-300">
                  ✓ Complete
                  {entry?.quizScore !== null && entry?.quizScore !== undefined
                    ? ` · quiz ${entry.quizScore}/${entry.quizTotal ?? mission.quiz.length}`
                    : ""}
                </span>
              )}
              {ready && started && !complete && (
                <span className="font-mono text-xs text-mist-500">
                  {entry?.completedSteps.length ?? 0}/{mission.steps.length}{" "}
                  steps done
                </span>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
