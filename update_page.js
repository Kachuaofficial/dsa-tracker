import fs from "fs";

let content = fs.readFileSync("src/app/page.tsx", "utf8");

// 1. Update Problem Type
content = content.replace(
`type Problem = {
  id: number;
  name: string;
  topic: string;
  difficulty: Difficulty;
  status: ProblemStatus;
  note: string;
  completedOn?: string;
};`,
`type Problem = {
  id: number;
  name: string;
  topic: string;
  difficulty: Difficulty;
  status: ProblemStatus;
  note: string;
  completedOn?: string;
  nextReview?: string;
  intervalDays?: number;
  ease?: "Easy" | "Hard";
};`
);

// 2. Remove RevisionCard and ConceptNote types completely
content = content.replace(/type RevisionCard = \{[\s\S]*?\};\n\n/g, "");
content = content.replace(/type ConceptNote = \{[\s\S]*?\};\n\n/g, "");

// 3. Remove revisions and notes from TrackerState
content = content.replace(/  revisions: RevisionCard\[\];\n  notes: ConceptNote\[\];\n/g, "");

// 4. Update revisionBuckets logic to iterate over state.problems
content = content.replace(
`  const revisionBuckets = useMemo(() => {
    const buckets: Record<RevisionBucket, RevisionCard[]> = {
      Overdue: [],
      Today: [],
      "This Week": [],
    };

    for (const card of state.revisions) {
      const diff = diffInDays(card.nextReview);
      if (diff < 0) {
        buckets.Overdue.push(card);
      } else if (diff === 0) {
        buckets.Today.push(card);
      } else if (diff <= 7) {
        buckets["This Week"].push(card);
      }
    }

    return buckets;
  }, [state.revisions]);`,
`  const revisionBuckets = useMemo(() => {
    const buckets: Record<RevisionBucket, Problem[]> = {
      Overdue: [],
      Today: [],
      "This Week": [],
    };

    const reviewableProblems = state.problems.filter(p => p.status === "Done" && p.nextReview);

    for (const problem of reviewableProblems) {
      const diff = diffInDays(problem.nextReview);
      if (diff < 0) {
        buckets.Overdue.push(problem);
      } else if (diff === 0) {
        buckets.Today.push(problem);
      } else if (diff <= 7) {
        buckets["This Week"].push(problem);
      }
    }

    return buckets;
  }, [state.problems]);`
);

// 5. Update toggleProblemStatus to seed spaced repetition data when marked as Done
content = content.replace(
`  function toggleProblemStatus(problemId: number) {
    setState((current) => ({
      ...current,
      problems: current.problems.map((problem) =>
        problem.id === problemId
          ? {
              ...problem,
              status: problem.status === "Done" ? "To-Do" : "Done",
              completedOn:
                problem.status === "Done" ? undefined : offsetIsoDate(0),
            }
          : problem,
      ),
    }));
  }`,
`  function toggleProblemStatus(problemId: number) {
    setState((current) => ({
      ...current,
      problems: current.problems.map((problem) => {
        if (problem.id !== problemId) return problem;
        
        const nextStatus = problem.status === "Done" ? "To-Do" : "Done";
        return {
          ...problem,
          status: nextStatus,
          completedOn: nextStatus === "Done" ? offsetIsoDate(0) : undefined,
          nextReview: nextStatus === "Done" ? offsetIsoDate(1) : undefined,
          intervalDays: nextStatus === "Done" ? 1 : undefined,
          ease: nextStatus === "Done" ? "Hard" : undefined,
        };
      }),
    }));
  }`
);

// 6. Update rescheduleRevision to rescheduleProblemRevision
content = content.replace(
`  function rescheduleRevision(cardId: number, response: "Easy" | "Hard") {
    setState((current) => ({
      ...current,
      revisions: current.revisions.map((card) => {
        if (card.id !== cardId) {
          return card;
        }

        const nextInterval =
          response === "Easy"
            ? Math.max(2, Math.ceil(card.intervalDays * 2))
            : 1;

        return {
          ...card,
          ease: response,
          intervalDays: nextInterval,
          nextReview: offsetIsoDate(nextInterval),
        };
      }),
    }));
  }`,
`  function rescheduleProblemRevision(problemId: number, response: "Easy" | "Hard") {
    setState((current) => ({
      ...current,
      problems: current.problems.map((problem) => {
        if (problem.id !== problemId || problem.status !== "Done") {
          return problem;
        }

        const interval = problem.intervalDays || 1;
        const nextInterval =
          response === "Easy"
            ? Math.max(2, Math.ceil(interval * 2))
            : 1;

        return {
          ...problem,
          ease: response,
          intervalDays: nextInterval,
          nextReview: offsetIsoDate(nextInterval),
        };
      }),
    }));
  }`
);

// 7. Delete updateNote function
content = content.replace(/  function updateNote\([\s\S]*?\}\n\n/g, "\n");


// 8. Update the Spaced Revision rendering logic to render Problem instances
let spacedRenderTarget = `                        <article
                          key={card.id}
                          className="group/card rounded-2xl border border-white/5 bg-zinc-900/50 p-5 transition hover:border-cyan-500/30 hover:bg-zinc-900"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h4 className="font-bold text-white group-hover/card:text-cyan-400 transition-colors">
                                {card.title}
                              </h4>
                              <p className="mt-1 flex items-center gap-2 text-xs font-medium text-zinc-500">
                                {card.topic} <span className="h-1 w-1 rounded-full bg-zinc-700" /> T+{card.intervalDays} day{card.intervalDays === 1 ? "" : "s"}
                              </p>
                            </div>
                            <span className="rounded-lg border border-white/5 bg-zinc-950/80 px-2.5 py-1 text-xs font-bold text-zinc-400 transition group-hover/card:border-cyan-500/20 group-hover/card:text-cyan-300">
                              {formatDateLabel(card.nextReview)}
                            </span>
                          </div>

                          <div className="mt-5 flex gap-3 lg:justify-end">
                            <button
                              type="button"
                              onClick={() => rescheduleRevision(card.id, "Hard")}
                              className="w-full lg:w-auto rounded-xl border border-amber-500/20 bg-amber-500/10 px-5 py-2.5 text-xs font-bold text-amber-400 transition hover:bg-amber-500 hover:text-zinc-950 hover:shadow-[0_0_15px_rgba(245,158,11,0.4)]"
                            >
                              Need practice
                            </button>
                            <button
                              type="button"
                              onClick={() => rescheduleRevision(card.id, "Easy")}
                              className="w-full lg:w-auto rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-2.5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500 hover:text-zinc-950 hover:shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                            >
                              Reviewed well
                            </button>
                          </div>
                        </article>`;
                        
let spacedRenderReplacement = `                        <article
                          key={card.id}
                          className="group/card rounded-2xl border border-white/5 bg-zinc-900/50 p-5 transition hover:border-cyan-500/30 hover:bg-zinc-900"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h4 className="font-bold text-white group-hover/card:text-cyan-400 transition-colors">
                                {card.name}
                              </h4>
                              <p className="mt-1 flex items-center gap-2 text-xs font-medium text-zinc-500">
                                {card.topic} <span className="h-1 w-1 rounded-full bg-zinc-700" /> {card.difficulty} <span className="h-1 w-1 rounded-full bg-zinc-700" /> T+{card.intervalDays} day{card.intervalDays === 1 ? "" : "s"}
                              </p>
                            </div>
                            <span className="rounded-lg border border-white/5 bg-zinc-950/80 px-2.5 py-1 text-xs font-bold text-zinc-400 transition group-hover/card:border-cyan-500/20 group-hover/card:text-cyan-300">
                              {formatDateLabel(card.nextReview)}
                            </span>
                          </div>

                          <div className="mt-5 flex gap-3 lg:justify-end">
                            <button
                              type="button"
                              onClick={() => rescheduleProblemRevision(card.id, "Hard")}
                              className="w-full lg:w-auto rounded-xl border border-amber-500/20 bg-amber-500/10 px-5 py-2.5 text-xs font-bold text-amber-400 transition hover:bg-amber-500 hover:text-zinc-950 hover:shadow-[0_0_15px_rgba(245,158,11,0.4)]"
                            >
                              Need practice
                            </button>
                            <button
                              type="button"
                              onClick={() => rescheduleProblemRevision(card.id, "Easy")}
                              className="w-full lg:w-auto rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-2.5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500 hover:text-zinc-950 hover:shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                            >
                              Reviewed well
                            </button>
                          </div>
                        </article>`;

content = content.replace(spacedRenderTarget, spacedRenderReplacement);


// 9. Delete the whole Concept Notes section entirely at the bottom
const conceptNotesRegex = /<section className="rounded-\[32px\] border border-white\/5 bg-zinc-900\/40 p-6 backdrop-blur-xl">[\s\S]*?<\/section>/g;
content = content.replace(conceptNotesRegex, "");

fs.writeFileSync("src/app/page.tsx", content);
console.log("Successfully rebuilt page.tsx logic");
