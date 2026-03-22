"use client";

import {
  TrackerLoadingScreen,
  TrackerShell,
  TrackerSignedOutPrompt,
} from "@/components/tracker/tracker-shell";
import { RevisionBucket, formatDateLabel, useTrackerApp } from "@/lib/tracker-client";

export default function RevisionPage() {
  const tracker = useTrackerApp();

  if (!tracker.isLoaded) {
    return <TrackerLoadingScreen timedOut={tracker.clerkLoadTimedOut} />;
  }

  if (!tracker.isSignedIn) {
    return <TrackerSignedOutPrompt />;
  }

  return (
    <TrackerShell
      title="Revision Queue"
      subtitle="Review due items on a dedicated page instead of hunting for them on the homepage."
    >
      <section className="grid gap-6">
        {(Object.keys(tracker.revisionBuckets) as RevisionBucket[]).map((bucket) => (
          <article
            key={bucket}
            className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">{bucket}</h2>
                <p className="mt-2 text-sm leading-7 text-slate-300">
                  {bucket === "Overdue"
                    ? "Start here first."
                    : bucket === "Today"
                      ? "Good items for your current session."
                      : "Queue for the next few days."}
                </p>
              </div>
              <span className="rounded-full border border-white/10 bg-slate-950/50 px-4 py-1 text-sm text-slate-300">
                {tracker.revisionBuckets[bucket].length} items
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {tracker.revisionBuckets[bucket].length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-300">
                  Nothing due here.
                </div>
              ) : (
                tracker.revisionBuckets[bucket].map((problem) => (
                  <article
                    key={problem.id}
                    className="rounded-3xl border border-white/10 bg-slate-950/50 p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{problem.name}</h3>
                        <p className="mt-2 text-sm text-slate-300">
                          {problem.topic} • due {problem.nextReview ? formatDateLabel(problem.nextReview) : "now"}
                        </p>
                        {problem.note ? (
                          <p className="mt-3 text-sm leading-7 text-slate-400">{problem.note}</p>
                        ) : null}
                      </div>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => tracker.rescheduleProblemRevision(problem.id, "Hard")}
                          className="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm font-semibold text-amber-100"
                        >
                          Need practice
                        </button>
                        <button
                          type="button"
                          onClick={() => tracker.rescheduleProblemRevision(problem.id, "Easy")}
                          className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-100"
                        >
                          Reviewed well
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </article>
        ))}
      </section>
    </TrackerShell>
  );
}
