"use client";

import {
  TrackerLoadingScreen,
  TrackerShell,
  TrackerSignedOutPrompt,
} from "@/components/tracker/tracker-shell";
import { difficultyOrder, formatDateLabel, useTrackerApp } from "@/lib/tracker-client";
import { apnaCollegeSheet, striverSheet, googleSheet, metaSheet, amazonSheet } from "@/lib/sheets";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function MarkdownNoteEditor({
  problem,
  tracker,
}: {
  problem: any;
  tracker: ReturnType<typeof useTrackerApp>;
}) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="mt-4 w-full">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Concept Note
        </span>
        <button
          type="button"
          onClick={() => setIsEditing(!isEditing)}
          className="rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-400 transition hover:bg-cyan-400/20 shadow-[0_0_10px_rgba(34,211,238,0.1)]"
        >
          {isEditing ? "Preview" : "Edit Markdown"}
        </button>
      </div>
      {isEditing ? (
        <textarea
          value={problem.note}
          onChange={(event) =>
            tracker.updateProblemNote(problem.id, event.target.value)
          }
          rows={5}
          placeholder="Use Markdown to format your approach..."
          className="w-full rounded-2xl border border-cyan-400/20 bg-slate-950/60 px-4 py-3 text-sm leading-relaxed text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-400/50 shadow-inner transition-colors"
        />
      ) : (
        <div className="prose prose-invert prose-sm max-w-none rounded-2xl border border-white/[0.05] bg-slate-950/30 px-5 py-4 text-slate-300 min-h-[108px] overflow-x-auto">
          {problem.note ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {problem.note}
            </ReactMarkdown>
          ) : (
            <span className="italic text-slate-500">
              No tactical approach documented yet. Click Edit to add code, lists, or notes.
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default function ProblemsPage() {
  const tracker = useTrackerApp();

  if (!tracker.isLoaded) {
    return <TrackerLoadingScreen timedOut={tracker.clerkLoadTimedOut} />;
  }

  if (!tracker.isSignedIn) {
    return <TrackerSignedOutPrompt />;
  }

  return (
    <TrackerShell
      title="Problem Tracker"
      subtitle="Add, filter, and complete problems without the rest of the dashboard getting in your way."
    >
      <section className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
        <h2 className="text-2xl font-bold text-white">Add a problem</h2>
        <form
          onSubmit={tracker.addProblem}
          className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr_0.8fr_1.4fr_auto]"
        >
          <input
            value={tracker.draft.name}
            onChange={(event) => tracker.updateDraft("name", event.target.value)}
            placeholder="Problem name"
            className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none"
          />
          <input
            value={tracker.draft.topic}
            onChange={(event) => tracker.updateDraft("topic", event.target.value)}
            placeholder="Topic"
            className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none"
          />
          <select
            value={tracker.draft.difficulty}
            onChange={(event) =>
              tracker.updateDraft("difficulty", event.target.value as (typeof difficultyOrder)[number])
            }
            className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none"
          >
            {difficultyOrder.map((difficulty) => (
              <option key={difficulty} value={difficulty}>
                {difficulty}
              </option>
            ))}
          </select>
          <input
            value={tracker.draft.note}
            onChange={(event) => tracker.updateDraft("note", event.target.value)}
            placeholder="Short note or approach"
            className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none"
          />
          <button
            type="submit"
            className="rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Add
          </button>
        </form>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <div className="flex flex-wrap gap-3">
            <input
              value={tracker.search}
              onChange={(event) => tracker.setSearch(event.target.value)}
              placeholder="Search by name or topic"
              className="min-w-60 flex-1 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none"
            />
            <select
              value={tracker.statusFilter}
              onChange={(event) => tracker.setStatusFilter(event.target.value as typeof tracker.statusFilter)}
              className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none"
            >
              <option value="All">All status</option>
              <option value="Done">Done</option>
              <option value="To-Do">To-Do</option>
            </select>
            <select
              value={tracker.difficultyFilter}
              onChange={(event) =>
                tracker.setDifficultyFilter(event.target.value as typeof tracker.difficultyFilter)
              }
              className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none"
            >
              <option value="All">All difficulty</option>
              {difficultyOrder.map((difficulty) => (
                <option key={difficulty} value={difficulty}>
                  {difficulty}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-6 space-y-4">
            {tracker.filteredProblems.map((problem) => (
              <article
                key={problem.id}
                className="rounded-3xl border border-white/10 bg-slate-950/50 p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                  <div className="w-full space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-white">{problem.name}</h3>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                        {problem.topic}
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                        {problem.difficulty}
                      </span>
                    </div>
                    <MarkdownNoteEditor problem={problem} tracker={tracker} />
                  </div>
                  <div className="flex min-w-44 flex-col items-start gap-3 lg:items-end">
                    <button
                      type="button"
                      onClick={() => tracker.toggleProblemStatus(problem.id)}
                      className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                        problem.status === "Done"
                          ? "border border-white/10 bg-white/5 text-white"
                          : "bg-cyan-400 text-slate-950"
                      }`}
                    >
                      {problem.status === "Done" ? "Mark To-Do" : "Mark Done"}
                    </button>
                    <p className="text-xs text-slate-400">
                      {problem.completedOn
                        ? `Completed on ${formatDateLabel(problem.completedOn)}`
                        : "Not completed yet"}
                    </p>
                    {problem.status === "Done" && problem.nextReview ? (
                      <p className="text-xs text-cyan-200">
                        Next review {formatDateLabel(problem.nextReview)}
                      </p>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </article>

        <article className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <h2 className="text-2xl font-bold text-white">Curated additions</h2>
          <p className="mt-2 text-sm leading-7 text-slate-300">
            Add from your existing sheets when you want a quick starting list.
          </p>

          <div className="mt-6 space-y-5">
            {[
              { title: "Striver sheet", items: striverSheet.slice(0, 8) },
              { title: "Apna College sheet", items: apnaCollegeSheet.slice(0, 8) },
              { title: "Google Targets", items: googleSheet },
              { title: "Meta Targets", items: metaSheet },
              { title: "Amazon Targets", items: amazonSheet },
            ].map((sheet) => (
              <div key={sheet.title} className="rounded-3xl border border-white/10 bg-slate-950/50 p-5">
                <h3 className="text-lg font-semibold text-white">{sheet.title}</h3>
                <div className="mt-4 space-y-3">
                  {sheet.items.map((problem) => (
                    <div
                      key={`${sheet.title}-${problem.name}`}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                    >
                      <div>
                        <p className="font-medium text-white">{problem.name}</p>
                        <p className="text-xs text-slate-400">
                          {problem.topic} • {problem.difficulty}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => tracker.addSheetProblem(problem)}
                        className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </TrackerShell>
  );
}
