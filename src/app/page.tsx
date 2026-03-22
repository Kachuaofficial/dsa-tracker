"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  Flame,
  Plus,
  Target,
  Timer,
  Trash2,
} from "lucide-react";
import {
  TrackerLoadingScreen,
  TrackerShell,
  TrackerSignedOutPrompt,
} from "@/components/tracker/tracker-shell";
import { useTrackerApp } from "@/lib/tracker-client";

export default function Home() {
  const tracker = useTrackerApp();

  if (!tracker.isLoaded) {
    return <TrackerLoadingScreen timedOut={tracker.clerkLoadTimedOut} />;
  }

  if (!tracker.isSignedIn) {
    return <TrackerSignedOutPrompt />;
  }

  const dueNow =
    tracker.revisionBuckets.Overdue.length + tracker.revisionBuckets.Today.length;

  return (
    <TrackerShell
      title="Dashboard"
      subtitle="Use this as your command center, then jump into a focused page for actual work."
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Solved problems",
            value: tracker.solvedProblems.length,
            helper: `${tracker.completedToday} finished today`,
            icon: CheckCircle2,
          },
          {
            label: "Topics covered",
            value: tracker.topicsCovered,
            helper: `${tracker.accuracy}% note-backed accuracy`,
            icon: Target,
          },
          {
            label: "Revision due",
            value: dueNow,
            helper: `${tracker.revisionBuckets["This Week"].length} more this week`,
            icon: Timer,
          },
          {
            label: "Current streak",
            value: tracker.streak,
            helper: "Keep the chain alive",
            icon: Flame,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.label}
              className="rounded-[28px] border border-white/10 bg-white/6 p-5 backdrop-blur"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-300">{card.label}</p>
                <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-2 text-cyan-200">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-4 text-4xl font-bold text-white">{card.value}</p>
              <p className="mt-2 text-sm text-slate-400">{card.helper}</p>
            </article>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Next actions</h2>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Open the dedicated page for the task you want to focus on.
              </p>
            </div>
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">
              Separate pages
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              {
                href: "/problems",
                title: "Problem tracker",
                description: "Add problems, write notes, and mark them done.",
                helper: `${tracker.filteredProblems.length} currently visible`,
              },
              {
                href: "/roadmap",
                title: "Roadmap",
                description: "Check progress phase by phase instead of scrolling one huge page.",
                helper: `${tracker.roadmapCompletion.progress}% complete`,
              },
              {
                href: "/revision",
                title: "Revision queue",
                description: "Review overdue and today items in one focused list.",
                helper: `${dueNow} due now`,
              },
              {
                href: "/patterns",
                title: "Pattern practice",
                description: "Browse patterns cleanly and open question pages from there.",
                helper: `${tracker.patternMastery}% average mastery`,
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-3xl border border-white/10 bg-slate-950/50 p-5 transition hover:border-cyan-400/25 hover:bg-slate-950/70"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <ChevronRight className="h-4 w-4 text-cyan-300 transition group-hover:translate-x-1" />
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-300">
                  {item.description}
                </p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  {item.helper}
                </p>
              </Link>
            ))}
          </div>
        </article>

        <article className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Daily targets</h2>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Add your own targets and check them off here.
              </p>
            </div>
            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-1 text-sm font-semibold text-emerald-200">
              {tracker.todayTargetProgress}%
            </span>
          </div>

          <form onSubmit={tracker.addTarget} className="mt-6 flex gap-3">
            <input
              value={tracker.targetDraft}
              onChange={(event) => tracker.setTargetDraft(event.target.value)}
              placeholder="Add a target for today"
              className="flex-1 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          <div className="mt-6 space-y-3">
            {tracker.state.targets.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-sm text-slate-300">
                No targets yet in this account.
              </div>
            ) : (
              tracker.state.targets.map((target) => (
                <div
                  key={target.id}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${
                    target.done
                      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-100"
                      : "border-white/10 bg-slate-950/40 text-slate-300 hover:border-cyan-400/20"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => tracker.toggleTarget(target.id)}
                    className="flex flex-1 items-center justify-between gap-3 text-left"
                  >
                    <span>{target.label}</span>
                    <span>{target.done ? "Done" : "Pending"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => tracker.removeTarget(target.id)}
                    className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:border-rose-400/20 hover:text-rose-200"
                    aria-label={`Remove ${target.label}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Streaks</h2>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Streaks are now fully tied to days when you actually complete problems.
              </p>
            </div>
            <span className="rounded-full border border-orange-400/20 bg-orange-400/10 px-4 py-1 text-sm font-semibold text-orange-100">
              {tracker.streak} days current
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-5">
              <p className="text-sm text-slate-400">Current streak</p>
              <p className="mt-2 text-4xl font-bold text-white">{tracker.streak}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-5">
              <p className="text-sm text-slate-400">Longest streak</p>
              <p className="mt-2 text-4xl font-bold text-white">{tracker.longestStreak}</p>
            </div>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Last 7 days
            </p>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {tracker.activeDaysLast7.map((day) => (
                <div
                  key={day.date}
                  className={`rounded-2xl border px-2 py-3 text-center text-xs ${
                    day.active
                      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-100"
                      : "border-white/10 bg-slate-950/40 text-slate-400"
                  }`}
                >
                  <div>{day.date.slice(8)}</div>
                  <div className="mt-1">{day.active ? "Active" : "Missed"}</div>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Topics covered</h2>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                This now shows real topic progress from your solved problems.
              </p>
            </div>
            <Link
              href="/problems"
              className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/15"
            >
              Open problems
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {tracker.topicSummaries.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-sm text-slate-300">
                Solve a few problems and your topic coverage will show up here.
              </div>
            ) : (
              tracker.topicSummaries.map((topic) => (
                <div
                  key={topic.topic}
                  className="rounded-3xl border border-white/10 bg-slate-950/50 p-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{topic.topic}</h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {topic.solved} solved out of {topic.total}
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-200">
                      {topic.progress}%
                    </span>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                      style={{ width: `${topic.progress}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Activity heatmap</h2>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              Blank days are easier to notice now that the work sections live on their own pages.
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-slate-950/50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">
            Last 70 days
          </span>
        </div>

        <div className="mt-6 grid grid-cols-10 gap-2 sm:grid-cols-14 lg:grid-cols-35">
          {tracker.heatmapData.map((day) => (
            <div
              key={day.date}
              title={`${day.date}: ${day.count} solved`}
              className={`aspect-square rounded-md border border-white/5 ${day.intensity}`}
            />
          ))}
        </div>
      </section>
    </TrackerShell>
  );
}
