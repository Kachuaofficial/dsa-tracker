"use client";

import Link from "next/link";
import {
  TrackerLoadingScreen,
  TrackerShell,
  TrackerSignedOutPrompt,
} from "@/components/tracker/tracker-shell";
import { slugifyPatternName, useTrackerApp } from "@/lib/tracker-client";

export default function PatternsPage() {
  const tracker = useTrackerApp();

  if (!tracker.isLoaded) {
    return <TrackerLoadingScreen timedOut={tracker.clerkLoadTimedOut} />;
  }

  if (!tracker.isSignedIn) {
    return <TrackerSignedOutPrompt />;
  }

  const patternsByCategory = tracker.state.patterns.reduce<
    Record<string, typeof tracker.state.patterns>
  >((groups, pattern) => {
    if (!groups[pattern.category]) {
      groups[pattern.category] = [];
    }
    groups[pattern.category].push(pattern);
    return groups;
  }, {});

  return (
    <TrackerShell
      title="Pattern Practice"
      subtitle="Browse patterns by category, then open a dedicated question page for the one you want to practice."
    >
      {Object.entries(patternsByCategory).map(([category, patterns]) => (
        <section
          key={category}
          className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">{category}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Choose a pattern and open its question page.
              </p>
            </div>
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1 text-sm text-cyan-100">
              {patterns.length} patterns
            </span>
          </div>

          <div className="mt-6 space-y-4">
            {patterns.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-300">
                No patterns in this category.
              </div>
            ) : (
              patterns.map((pattern) => (
                <article
                  key={slugifyPatternName(pattern.name)}
                  className="rounded-3xl border border-white/10 bg-slate-950/50 p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-xl font-semibold text-white">{pattern.name}</h3>
                        <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100">
                          {pattern.mastery}% mastery
                        </span>
                      </div>
                      <p className="text-sm leading-7 text-slate-300">{pattern.summary}</p>
                      <p className="text-sm leading-7 text-slate-400">{pattern.solvingPrompt}</p>
                    </div>
                    <div className="flex min-w-52 flex-col items-start gap-3 lg:items-end">
                      <Link
                        href={`/patterns/${slugifyPatternName(pattern.name)}`}
                        className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                      >
                        Open question page
                      </Link>
                      <p className="max-w-56 text-right text-xs leading-6 text-slate-400">
                        Practice happens inside the question page for this pattern.
                      </p>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      ))}
    </TrackerShell>
  );
}
