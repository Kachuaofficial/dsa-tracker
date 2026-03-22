"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckSquare, ExternalLink, Square } from "lucide-react";
import type { PatternQuestion } from "@/lib/pattern-catalog";

type Props = {
  patternName: string;
  questions: PatternQuestion[];
};

export default function PatternQuestionsClient({
  patternName,
  questions,
}: Props) {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;

    async function loadProgress() {
      try {
        const response = await fetch("/api/pattern-questions/progress", {
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const payload = (await response.json()) as {
          progress?: Record<string, boolean>;
        };

        if (!cancelled) {
          setCompleted(payload.progress ?? {});
        }
      } catch {
        // Ignore UI-only fetch issues and keep checkboxes interactive.
      }
    }

    void loadProgress();

    return () => {
      cancelled = true;
    };
  }, []);

  const completedCount = useMemo(
    () => questions.filter((question) => completed[question.externalId]).length,
    [completed, questions],
  );

  function toggleQuestion(questionId: string) {
    setCompleted((current) => {
      const nextCompleted = !current[questionId];
      const nextState = {
        ...current,
        [questionId]: nextCompleted,
      };

      void fetch("/api/pattern-questions/progress", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          questionId,
          completed: nextCompleted,
        }),
      }).catch(() => {
        // Keep the optimistic state even if the request fails momentarily.
      });

      return nextState;
    });
  }

  return (
    <>
      <section className="rounded-[32px] border border-white/10 bg-white/6 p-8 shadow-2xl shadow-cyan-950/30 backdrop-blur">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {patternName}
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-300">
              Work through the questions for this pattern and check them off as
              you complete them.
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 px-5 py-4 text-right">
            <p className="text-sm text-slate-400">Completed</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {completedCount}/{questions.length}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4">
        {questions.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/6 p-6 text-slate-300 backdrop-blur">
            No questions are linked to this pattern yet.
          </div>
        ) : (
          questions.map((question, index) => {
            const isDone = Boolean(completed[question.externalId]);

            return (
              <article
                key={question.externalId}
                className={`rounded-3xl border p-6 backdrop-blur transition ${
                  isDone
                    ? "border-emerald-400/25 bg-emerald-400/8"
                    : "border-white/10 bg-white/6"
                }`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-xs text-slate-300">
                        #{index + 1}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          question.difficulty === "Easy"
                            ? "bg-emerald-400/15 text-emerald-200"
                            : question.difficulty === "Medium"
                              ? "bg-cyan-400/15 text-cyan-200"
                              : "bg-fuchsia-400/15 text-fuchsia-200"
                        }`}
                      >
                        {question.difficulty}
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                        {question.source}
                      </span>
                    </div>
                    <h2 className="text-2xl font-semibold text-white">
                      {question.title}
                    </h2>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => toggleQuestion(question.externalId)}
                      className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                        isDone
                          ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
                          : "border-white/10 bg-white/5 text-slate-200 hover:border-cyan-400/30"
                      }`}
                    >
                      {isDone ? (
                        <CheckSquare className="h-4 w-4" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                      {isDone ? "Completed" : "Mark complete"}
                    </button>
                    <a
                      href={question.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                    >
                      Open problem
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>
    </>
  );
}
