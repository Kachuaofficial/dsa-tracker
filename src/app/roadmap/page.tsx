"use client";

import {
  TrackerLoadingScreen,
  TrackerShell,
  TrackerSignedOutPrompt,
} from "@/components/tracker/tracker-shell";
import { useTrackerApp } from "@/lib/tracker-client";

export default function RoadmapPage() {
  const tracker = useTrackerApp();

  if (!tracker.isLoaded) {
    return <TrackerLoadingScreen timedOut={tracker.clerkLoadTimedOut} />;
  }

  if (!tracker.isSignedIn) {
    return <TrackerSignedOutPrompt />;
  }

  return (
    <TrackerShell
      title="Roadmap"
      subtitle="Work phase by phase instead of mixing roadmap progress with every other widget."
    >
      <section className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Six-phase roadmap</h2>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              Clear scope. Visible progress. Better focus.
            </p>
          </div>
          <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1 text-sm font-semibold text-cyan-100">
            {tracker.roadmapCompletion.progress}% complete
          </span>
        </div>

        <div className="mt-6 space-y-4">
          {tracker.state.phases.map((phase) => {
            const done = phase.topics.filter((topic) => topic.checked).length;
            const progress = phase.topics.length === 0
              ? 0
              : Math.round((done / phase.topics.length) * 100);

            return (
              <article
                key={phase.id}
                className="rounded-3xl border border-white/10 bg-slate-950/50 p-5"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xl font-semibold text-white">{phase.title}</h3>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                        {phase.duration}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-7 text-slate-300">
                      {phase.description}
                    </p>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-300">
                    {progress}%
                  </span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {phase.topics.map((topic) => (
                    <button
                      key={topic.name}
                      type="button"
                      onClick={() => tracker.toggleTopic(phase.id, topic.name)}
                      className={`rounded-full border px-3 py-2 text-sm transition ${
                        topic.checked
                          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-100"
                          : "border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/20"
                      }`}
                    >
                      {topic.name}
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </TrackerShell>
  );
}
