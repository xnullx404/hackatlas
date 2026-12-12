"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CommandBlock from "@/components/CommandBlock";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import {
  MISSIONS,
  OS_INSTALL_HINT,
  OS_LABELS,
  SKILL_LABELS,
  fillCommand,
  getMission,
  missionStepsFor,
  sanitizeTarget,
  type MissionOS,
  type SkillLevel,
} from "@/lib/missions";

const SKILLS: SkillLevel[] = ["beginner", "intermediate", "advanced"];
const OSES: MissionOS[] = ["kali", "ubuntu", "macos", "windows"];

export default function MissionPlanner({
  initialMission,
}: {
  initialMission?: string;
}) {
  const { user, configured } = useAuth();
  const [missionSlug, setMissionSlug] = useState(
    initialMission && getMission(initialMission)
      ? initialMission
      : MISSIONS[0].slug,
  );
  const [target, setTarget] = useState("");
  const [skill, setSkill] = useState<SkillLevel>("beginner");
  const [os, setOs] = useState<MissionOS>("kali");
  const [generated, setGenerated] = useState(false);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [notice, setNotice] = useState<string | null>(null);
  const planRef = useRef<HTMLDivElement>(null);

  const mission = getMission(missionSlug) ?? MISSIONS[0];
  const steps = useMemo(
    () => missionStepsFor(mission, skill),
    [mission, skill],
  );
  const totalMinutes = steps.reduce((s, x) => s + x.minutes, 0);
  const cleanTarget = sanitizeTarget(target);

  /* Restore shared plan from URL (?mission=&target=&skill=&os=) */
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const m = p.get("mission");
    if (m && getMission(m)) setMissionSlug(m);
    const t = p.get("target");
    if (t) setTarget(t);
    const s = p.get("skill");
    if (s && SKILLS.includes(s as SkillLevel)) setSkill(s as SkillLevel);
    const o = p.get("os");
    if (o && OSES.includes(o as MissionOS)) setOs(o as MissionOS);
    if (t) setGenerated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Persist checklist progress locally per mission+target */
  const progressKey = `hackatlas-mission-${missionSlug}-${cleanTarget || "none"}`;
  useEffect(() => {
    try {
      const raw = localStorage.getItem(progressKey);
      setDone(new Set(raw ? (JSON.parse(raw) as number[]) : []));
    } catch {
      setDone(new Set());
    }
  }, [progressKey]);

  const toggleDone = (i: number) => {
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      try {
        localStorage.setItem(progressKey, JSON.stringify([...next]));
      } catch {}
      return next;
    });
  };

  const script = useMemo(() => {
    const lines = [
      "#!/usr/bin/env bash",
      `# HackAtlas Mission: ${mission.name}`,
      `# Target: ${cleanTarget || "{target}"} · Level: ${SKILL_LABELS[skill]} · OS: ${OS_LABELS[os]}`,
      "# Authorised targets only — systems you own or have written permission to test.",
      "set -u",
      "",
    ];
    steps.forEach((s, i) => {
      lines.push(`# ── Step ${i + 1} [${s.phase}] ${s.title} (${s.tool})`);
      lines.push(`# Why: ${s.why}`);
      lines.push(fillCommand(s.command, target));
      lines.push("");
    });
    return lines.join("\n");
  }, [mission, steps, target, cleanTarget, skill, os]);

  const markdown = useMemo(() => {
    const lines = [
      `# ${mission.name} — HackAtlas Mission Plan`,
      "",
      `**Target:** ${cleanTarget || "{target}"} · **Level:** ${SKILL_LABELS[skill]} · **OS:** ${OS_LABELS[os]} · **Est. time:** ~${totalMinutes} min`,
      "",
      `> ${mission.outcome}`,
      "",
      "> Authorised targets only — systems you own or have written permission to test.",
      "",
    ];
    steps.forEach((s, i) => {
      lines.push(`## Step ${i + 1} · ${s.phase} — ${s.title}`);
      lines.push("");
      lines.push(`**Why:** ${s.why}`);
      lines.push("");
      lines.push("```bash");
      lines.push(fillCommand(s.command, target));
      lines.push("```");
      lines.push("");
      lines.push(`**Expect:** ${s.expect}`);
      lines.push("");
      lines.push(`**Tip:** ${s.tip}`);
      lines.push("");
    });
    return lines.join("\n");
  }, [mission, steps, target, cleanTarget, skill, os, totalMinutes]);

  const download = (name: string, content: string, type: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const shareUrl = useCallback(() => {
    const p = new URLSearchParams({
      mission: missionSlug,
      skill,
      os,
      ...(cleanTarget ? { target: cleanTarget } : {}),
    });
    return `${window.location.origin}/missions?${p.toString()}`;
  }, [missionSlug, skill, os, cleanTarget]);

  const copyText = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(msg);
    } catch {
      setNotice("Copy failed — select and copy manually.");
    }
    setTimeout(() => setNotice(null), 3500);
  };

  const savePlan = async () => {
    const payload = {
      mission_slug: missionSlug,
      target: cleanTarget,
      skill,
      os,
      plan_markdown: markdown,
    };
    if (configured && user) {
      const supabase = createClient();
      if (supabase) {
        const { error } = await supabase
          .from("saved_missions")
          .insert({ ...payload, user_id: user.id });
        if (!error) {
          setNotice("Mission saved to your account.");
          setTimeout(() => setNotice(null), 3500);
          return;
        }
        // Table may not exist yet (migration pending) — fall through to local.
      }
    }
    try {
      const key = "hackatlas-saved-missions";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]") as unknown[];
      existing.push({ ...payload, saved_at: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(existing));
      setNotice(
        user
          ? "Saved on this device (account sync activates after the database update)."
          : "Saved on this device. Log in to sync missions to your account.",
      );
    } catch {
      setNotice("Could not save — browser storage unavailable.");
    }
    setTimeout(() => setNotice(null), 4500);
  };

  const generate = () => {
    setGenerated(true);
    const p = new URLSearchParams({
      mission: missionSlug,
      skill,
      os,
      ...(cleanTarget ? { target: cleanTarget } : {}),
    });
    window.history.replaceState(null, "", `/missions?${p.toString()}`);
    requestAnimationFrame(() =>
      planRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };

  const segBtn = (active: boolean) =>
    `rounded-lg px-3 py-2 font-mono text-xs transition sm:text-sm ${
      active
        ? "bg-phosphor-500/15 text-phosphor-300 shadow-glow-sm ring-1 ring-phosphor-500/50"
        : "text-mist-300 ring-1 ring-ink-600 hover:text-mist-100 hover:ring-ink-500"
    }`;

  return (
    <div>
      {/* ── Step 1: pick a mission ─────────────────────────── */}
      <p className="eyebrow">$ ./plan --mission</p>
      <h2 className="heading mt-2 text-2xl sm:text-3xl">
        1 · Pick your mission
      </h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MISSIONS.map((m) => {
          const active = m.slug === missionSlug;
          return (
            <button
              key={m.slug}
              onClick={() => {
                setMissionSlug(m.slug);
                setGenerated(false);
              }}
              aria-pressed={active}
              className={`card-sheen glass rounded-2xl p-5 text-left transition duration-300 hover:-translate-y-0.5 ${
                active ? "shadow-glow ring-1 ring-phosphor-500/60" : ""
              }`}
            >
              <span
                className="font-mono text-[11px] uppercase tracking-[0.25em]"
                style={{ color: m.accent }}
              >
                {m.steps.length} steps · ~
                {m.steps.reduce((s, x) => s + x.minutes, 0)} min
              </span>
              <span className="mt-2 block font-display text-lg font-bold text-mist-100">
                {m.name}
              </span>
              <span className="mt-1 block text-sm text-mist-300">
                {m.tagline}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Step 2: target + level + OS ────────────────────── */}
      <h2 className="heading mt-12 text-2xl sm:text-3xl">
        2 · Aim it at your target
      </h2>
      <div className="glass mt-5 rounded-2xl p-5 sm:p-6">
        <label className="label" htmlFor="mission-target">
          {mission.targetLabel}
        </label>
        <input
          id="mission-target"
          className="input font-mono"
          placeholder={mission.targetPlaceholder}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
        <p className="mt-2 text-xs text-mist-500">{mission.targetHint}</p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <span className="label">Your level</span>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((s) => (
                <button
                  key={s}
                  className={segBtn(skill === s)}
                  onClick={() => setSkill(s)}
                  aria-pressed={skill === s}
                >
                  {SKILL_LABELS[s]}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-mist-500">
              Higher levels unlock deeper steps. Start honest — you can
              regenerate anytime.
            </p>
          </div>
          <div>
            <span className="label">Your OS</span>
            <div className="flex flex-wrap gap-2">
              {OSES.map((o) => (
                <button
                  key={o}
                  className={segBtn(os === o)}
                  onClick={() => setOs(o)}
                  aria-pressed={os === o}
                >
                  {OS_LABELS[o]}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-mist-500">{OS_INSTALL_HINT[os]}</p>
          </div>
        </div>

        <button onClick={generate} className="btn-primary mt-7 w-full sm:w-auto">
          Generate my mission plan →
        </button>
        <p className="mt-3 font-mono text-[11px] text-mist-500">
          ⚠ Authorised targets only — systems you own or have written
          permission to test.
        </p>
      </div>

      {/* ── Step 3: the plan ───────────────────────────────── */}
      {generated && (
        <div ref={planRef} className="mt-14 scroll-mt-24">
          <p className="eyebrow">$ mission --briefing</p>
          <h2 className="heading mt-2 text-3xl sm:text-4xl">
            {mission.name}
            {cleanTarget && (
              <span className="text-gradient"> · {cleanTarget}</span>
            )}
          </h2>
          <p className="mt-3 max-w-3xl text-mist-300">{mission.description}</p>
          <div className="glass mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl px-5 py-4 font-mono text-xs text-mist-300 sm:text-sm">
            <span>
              <span className="text-phosphor-300">{steps.length}</span> steps
            </span>
            <span>
              ~<span className="text-phosphor-300">{totalMinutes} min</span>{" "}
              total
            </span>
            <span>
              level{" "}
              <span className="text-phosphor-300">{SKILL_LABELS[skill]}</span>
            </span>
            <span>
              progress{" "}
              <span className="text-phosphor-300">
                {done.size}/{steps.length}
              </span>
            </span>
          </div>
          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-700"
            role="progressbar"
            aria-valuenow={done.size}
            aria-valuemax={steps.length}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-phosphor-600 to-phosphor-400 transition-all duration-500"
              style={{
                width: `${steps.length ? (done.size / steps.length) * 100 : 0}%`,
              }}
            />
          </div>
          <p className="mt-4 rounded-xl border border-phosphor-500/25 bg-phosphor-500/5 px-4 py-3 text-sm text-mist-100">
            <span className="font-mono text-xs uppercase tracking-widest text-phosphor-300">
              Outcome ·{" "}
            </span>
            {mission.outcome}
          </p>

          <ol className="relative mt-10 space-y-6 border-l border-ink-600 pl-6 sm:pl-10">
            {steps.map((s, i) => {
              const isDone = done.has(i);
              return (
                <li key={i} className="relative">
                  <span
                    className={`absolute -left-6 top-5 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full font-mono text-[11px] font-bold ring-1 transition sm:-left-10 ${
                      isDone
                        ? "bg-phosphor-500 text-ink-950 ring-phosphor-400"
                        : "bg-ink-850 text-phosphor-300 ring-ink-500"
                    }`}
                  >
                    {isDone ? "✓" : i + 1}
                  </span>
                  <article
                    className={`glass rounded-2xl p-5 transition sm:p-6 ${
                      isDone ? "opacity-70" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.22em]">
                      <span style={{ color: mission.accent }}>{s.phase}</span>
                      <span className="text-mist-500">~{s.minutes} min</span>
                      <Link
                        href={`/tools/${s.tool}`}
                        className="text-signal-300 underline-offset-4 hover:underline"
                      >
                        {s.tool} →
                      </Link>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-mist-100">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-mist-300">
                      <span className="font-mono text-[11px] uppercase tracking-widest text-phosphor-300">
                        Why ·{" "}
                      </span>
                      {s.why}
                    </p>
                    <div className="mt-4">
                      <CommandBlock
                        title={`step ${i + 1} · bash`}
                        command={fillCommand(s.command, target)}
                      />
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-mist-300">
                      <span className="font-mono text-[11px] uppercase tracking-widest text-signal-300">
                        Expect ·{" "}
                      </span>
                      {s.expect}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-mist-300">
                      <span className="font-mono text-[11px] uppercase tracking-widest text-amber2-300">
                        Tip ·{" "}
                      </span>
                      {s.tip}
                    </p>
                    <label className="mt-4 flex cursor-pointer items-center gap-2.5 font-mono text-xs text-mist-300">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleDone(i)}
                        className="h-4 w-4 accent-emerald-400"
                      />
                      Mark step complete
                    </label>
                  </article>
                </li>
              );
            })}
          </ol>

          {/* ── Export bar ─────────────────────────────────── */}
          <div className="glass mt-10 rounded-2xl p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold text-mist-100">
              Take it with you
            </h3>
            <p className="mt-1 text-sm text-mist-300">
              The whole mission as a runnable script, a Markdown checklist, a
              shareable link — or saved to your account.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                className="btn-primary"
                onClick={() =>
                  download(
                    `hackatlas-${missionSlug}.sh`,
                    script,
                    "text/x-shellscript",
                  )
                }
              >
                Download .sh script
              </button>
              <button
                className="btn-ghost"
                onClick={() =>
                  download(
                    `hackatlas-${missionSlug}.md`,
                    markdown,
                    "text/markdown",
                  )
                }
              >
                Download checklist (.md)
              </button>
              <button
                className="btn-ghost"
                onClick={() => copyText(script, "Script copied to clipboard.")}
              >
                Copy script
              </button>
              <button
                className="btn-ghost"
                onClick={() => copyText(shareUrl(), "Share link copied.")}
              >
                Copy share link
              </button>
              <button className="btn-ghost" onClick={savePlan}>
                {user ? "Save to my account" : "Save plan"}
              </button>
            </div>
            {notice && (
              <p className="mt-4 rounded-lg border border-phosphor-500/30 bg-phosphor-500/10 px-3 py-2 font-mono text-xs text-phosphor-200">
                {notice}
              </p>
            )}
            {!user && configured && (
              <p className="mt-3 text-xs text-mist-500">
                <Link href="/signup" className="text-phosphor-300 hover:underline">
                  Create a free account
                </Link>{" "}
                to sync saved missions across devices.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
