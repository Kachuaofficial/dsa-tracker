"use client";

import { useUser } from "@clerk/nextjs";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import type { SheetProblem } from "@/lib/sheets";

export type Difficulty = "Easy" | "Medium" | "Hard";
export type ProblemStatus = "Done" | "To-Do";
export type RevisionBucket = "Overdue" | "Today" | "This Week";

export type Problem = {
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
};

export type Topic = {
  name: string;
  checked: boolean;
};

export type Phase = {
  id: number;
  title: string;
  duration: string;
  description: string;
  topics: Topic[];
};

export type DailyTarget = {
  id: number;
  label: string;
  done: boolean;
};

export type PatternCard = {
  id: number;
  name: string;
  category: string;
  summary: string;
  solvingPrompt: string;
  exampleProblems: string[];
  mastery: number;
  nextReview: string;
  lastReviewed?: string;
  ease: "Easy" | "Hard";
};

export type TrackerState = {
  problems: Problem[];
  phases: Phase[];
  targets: DailyTarget[];
  patterns: PatternCard[];
};

export type ProblemDraft = {
  name: string;
  topic: string;
  difficulty: Difficulty;
  note: string;
};

export type TopicSummary = {
  topic: string;
  solved: number;
  total: number;
  progress: number;
};

export const difficultyOrder: Difficulty[] = ["Easy", "Medium", "Hard"];

export function formatDateLabel(dateString: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  }).format(new Date(dateString));
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function offsetIsoDate(days: number) {
  const date = startOfDay(new Date());
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function diffInDays(dateString: string) {
  const today = startOfDay(new Date()).getTime();
  const target = startOfDay(new Date(dateString)).getTime();
  return Math.round((target - today) / 86_400_000);
}

export function slugifyPatternName(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function createEmptyState(): TrackerState {
  return {
    problems: [],
    phases: [],
    targets: [],
    patterns: [],
  };
}

export function useTrackerApp() {
  const hydratedRef = useRef(false);
  const saveTimeoutRef = useRef<number | null>(null);
  const { isLoaded, isSignedIn, user } = useUser();
  const [clerkLoadTimedOut, setClerkLoadTimedOut] = useState(false);
  const [state, setState] = useState<TrackerState>(createEmptyState);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProblemStatus | "All">("All");
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | "All">("All");
  const [draft, setDraft] = useState<ProblemDraft>({
    name: "",
    topic: "",
    difficulty: "Easy",
    note: "",
  });
  const [targetDraft, setTargetDraft] = useState("");

  useEffect(() => {
    if (isLoaded) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setClerkLoadTimedOut(true);
    }, 6000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    let cancelled = false;

    async function hydrateState() {
      let nextState = createEmptyState();

      if (isSignedIn) {
        try {
          const response = await fetch("/api/tracker", {
            method: "GET",
            cache: "no-store",
          });

          if (response.ok) {
            const payload = (await response.json()) as {
              state?: TrackerState | null;
            };

            if (payload.state) {
              nextState = {
                ...createEmptyState(),
                ...payload.state,
              };
            }
          }
        } catch {
          // Keep empty local draft if the API is temporarily unavailable.
        }
      }

      if (!cancelled) {
        hydratedRef.current = true;
        setState(nextState);
      }
    }

    void hydrateState();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, user?.id]);

  useEffect(() => {
    if (!hydratedRef.current || !isLoaded || !isSignedIn) {
      return;
    }

    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = window.setTimeout(() => {
      void fetch("/api/tracker", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ state }),
      }).catch(() => {
        // Keep the optimistic UI even if a save fails momentarily.
      });
    }, 700);

    return () => {
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [isLoaded, isSignedIn, state]);

  const solvedProblems = useMemo(
    () => state.problems.filter((problem) => problem.status === "Done"),
    [state.problems],
  );

  const completionByDifficulty = useMemo(
    () =>
      difficultyOrder.map((difficulty) => {
        const total = state.problems.filter(
          (problem) => problem.difficulty === difficulty,
        ).length;
        const done = state.problems.filter(
          (problem) =>
            problem.difficulty === difficulty && problem.status === "Done",
        ).length;

        return {
          difficulty,
          total,
          done,
          progress: total === 0 ? 0 : Math.round((done / total) * 100),
        };
      }),
    [state.problems],
  );

  const revisionBuckets = useMemo(() => {
    const buckets: Record<RevisionBucket, Problem[]> = {
      Overdue: [],
      Today: [],
      "This Week": [],
    };

    const reviewableProblems = state.problems.filter(
      (problem) => problem.status === "Done" && problem.nextReview,
    );

    for (const problem of reviewableProblems) {
      const diff = diffInDays(problem.nextReview!);
      if (diff < 0) {
        buckets.Overdue.push(problem);
      } else if (diff === 0) {
        buckets.Today.push(problem);
      } else if (diff <= 7) {
        buckets["This Week"].push(problem);
      }
    }

    return buckets;
  }, [state.problems]);

  const patternBuckets = useMemo(() => {
    const buckets: Record<RevisionBucket, PatternCard[]> = {
      Overdue: [],
      Today: [],
      "This Week": [],
    };

    for (const pattern of state.patterns) {
      const diff = diffInDays(pattern.nextReview);
      if (diff < 0) {
        buckets.Overdue.push(pattern);
      } else if (diff === 0) {
        buckets.Today.push(pattern);
      } else if (diff <= 7) {
        buckets["This Week"].push(pattern);
      }
    }

    return buckets;
  }, [state.patterns]);

  const filteredProblems = useMemo(
    () =>
      state.problems.filter((problem) => {
        const query = search.toLowerCase();
        const matchesSearch =
          problem.name.toLowerCase().includes(query) ||
          problem.topic.toLowerCase().includes(query);
        const matchesStatus =
          statusFilter === "All" || problem.status === statusFilter;
        const matchesDifficulty =
          difficultyFilter === "All" || problem.difficulty === difficultyFilter;

        return matchesSearch && matchesStatus && matchesDifficulty;
      }),
    [difficultyFilter, search, state.problems, statusFilter],
  );

  const topicsCovered = useMemo(
    () => new Set(solvedProblems.map((problem) => problem.topic)).size,
    [solvedProblems],
  );

  const topicSummaries = useMemo(() => {
    const totals = new Map<string, { solved: number; total: number }>();

    for (const problem of state.problems) {
      const current = totals.get(problem.topic) ?? { solved: 0, total: 0 };
      current.total += 1;
      if (problem.status === "Done") {
        current.solved += 1;
      }
      totals.set(problem.topic, current);
    }

    return Array.from(totals.entries())
      .map(
        ([topic, counts]): TopicSummary => ({
          topic,
          solved: counts.solved,
          total: counts.total,
          progress:
            counts.total === 0
              ? 0
              : Math.round((counts.solved / counts.total) * 100),
        }),
      )
      .sort((left, right) => right.solved - left.solved || left.topic.localeCompare(right.topic));
  }, [state.problems]);

  const accuracy = useMemo(() => {
    const attempted = state.problems.filter(
      (problem) => problem.status === "Done" || problem.note.trim().length > 0,
    ).length;

    if (attempted === 0) {
      return 0;
    }

    return Math.round((solvedProblems.length / attempted) * 100);
  }, [solvedProblems.length, state.problems]);

  const roadmapCompletion = useMemo(() => {
    const topicTotals = state.phases.flatMap((phase) => phase.topics);
    const checked = topicTotals.filter((topic) => topic.checked).length;

    return {
      checked,
      total: topicTotals.length,
      progress:
        topicTotals.length === 0
          ? 0
          : Math.round((checked / topicTotals.length) * 100),
    };
  }, [state.phases]);

  const completedToday = solvedProblems.filter(
    (problem) => problem.completedOn === offsetIsoDate(0),
  ).length;

  const streak = useMemo(() => {
    const solvedDates = new Set(
      solvedProblems.map((problem) => problem.completedOn).filter(Boolean),
    );
    let count = 0;
    while (solvedDates.has(offsetIsoDate(-count))) {
      count += 1;
    }
    return count;
  }, [solvedProblems]);

  const longestStreak = useMemo(() => {
    const solvedDates = Array.from(
      new Set(
        solvedProblems
          .map((problem) => problem.completedOn)
          .filter((value): value is string => Boolean(value)),
      ),
    ).sort();

    if (solvedDates.length === 0) {
      return 0;
    }

    let longest = 1;
    let current = 1;

    for (let index = 1; index < solvedDates.length; index += 1) {
      const previous = startOfDay(new Date(solvedDates[index - 1])).getTime();
      const next = startOfDay(new Date(solvedDates[index])).getTime();
      if (next - previous === 86_400_000) {
        current += 1;
        longest = Math.max(longest, current);
      } else {
        current = 1;
      }
    }

    return longest;
  }, [solvedProblems]);

  const activeDaysLast7 = useMemo(() => {
    const solvedDates = new Set(
      solvedProblems.map((problem) => problem.completedOn).filter(Boolean),
    );

    return Array.from({ length: 7 }, (_, index) => {
      const isoDate = offsetIsoDate(-(6 - index));
      return {
        date: isoDate,
        active: solvedDates.has(isoDate),
      };
    });
  }, [solvedProblems]);

  const heatmapData = useMemo(() => {
    const solvedPerDay = new Map<string, number>();
    for (const problem of solvedProblems) {
      if (!problem.completedOn) {
        continue;
      }
      solvedPerDay.set(
        problem.completedOn,
        (solvedPerDay.get(problem.completedOn) ?? 0) + 1,
      );
    }

    return Array.from({ length: 70 }, (_, index) => {
      const date = startOfDay(new Date());
      date.setDate(date.getDate() - (69 - index));
      const isoDate = toIsoDate(date);
      const count = solvedPerDay.get(isoDate) ?? 0;
      let intensity = "bg-slate-800/70";

      if (count === 1) {
        intensity = "bg-cyan-500/55";
      } else if (count === 2) {
        intensity = "bg-cyan-400/80";
      } else if (count >= 3) {
        intensity = "bg-emerald-400";
      }

      return {
        date: isoDate,
        count,
        intensity,
      };
    });
  }, [solvedProblems]);

  const todayTargetProgress =
    state.targets.length === 0
      ? 0
      : Math.round(
          (state.targets.filter((target) => target.done).length /
            state.targets.length) *
            100,
        );

  const patternMastery =
    state.patterns.length === 0
      ? 0
      : Math.round(
          state.patterns.reduce((total, pattern) => total + pattern.mastery, 0) /
            state.patterns.length,
        );

  const weaknessAnalytics = useMemo(() => {
    const weakestPatterns = [...state.patterns]
      .sort((a, b) => {
        if (a.mastery !== b.mastery) return a.mastery - b.mastery;
        if (a.ease === "Hard" && b.ease !== "Hard") return -1;
        if (b.ease === "Hard" && a.ease !== "Hard") return 1;
        return 0;
      })
      .slice(0, 3);

    const topicStats = new Map<string, { total: number; easeHard: number }>();
    for (const problem of state.problems) {
      if (problem.status !== "Done") continue;
      const stats = topicStats.get(problem.topic) ?? { total: 0, easeHard: 0 };
      stats.total += 1;
      if (problem.ease === "Hard") stats.easeHard += 1;
      topicStats.set(problem.topic, stats);
    }

    const weakTopics = Array.from(topicStats.entries())
      .map(([topic, stats]) => ({
        topic,
        struggleRatio: stats.total > 0 ? Math.round((stats.easeHard / stats.total) * 100) : 0,
      }))
      .sort((a, b) => b.struggleRatio - a.struggleRatio)
      .slice(0, 3);

    return { weakestPatterns, weakTopics };
  }, [state.patterns, state.problems]);

  function updateDraft<K extends keyof ProblemDraft>(
    key: K,
    value: ProblemDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function addProblem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!draft.name.trim() || !draft.topic.trim()) {
      return;
    }

    setState((current) => ({
      ...current,
      problems: [
        {
          id: Date.now(),
          name: draft.name.trim(),
          topic: draft.topic.trim(),
          difficulty: draft.difficulty,
          status: "To-Do",
          note: draft.note.trim(),
        },
        ...current.problems,
      ],
    }));

    setDraft({
      name: "",
      topic: "",
      difficulty: "Easy",
      note: "",
    });
  }

  function addSheetProblem(sheetProblem: SheetProblem) {
    if (state.problems.some((problem) => problem.name === sheetProblem.name)) {
      return;
    }

    setState((current) => ({
      ...current,
      problems: [
        {
          id: Date.now() + Math.random(),
          name: sheetProblem.name,
          topic: sheetProblem.topic,
          difficulty: sheetProblem.difficulty,
          status: "To-Do",
          note: sheetProblem.note,
        },
        ...current.problems,
      ],
    }));
  }

  function toggleProblemStatus(problemId: number) {
    setState((current) => ({
      ...current,
      problems: current.problems.map((problem) => {
        if (problem.id !== problemId) {
          return problem;
        }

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
  }

  function updateProblemNote(problemId: number, note: string) {
    setState((current) => ({
      ...current,
      problems: current.problems.map((problem) =>
        problem.id === problemId ? { ...problem, note } : problem,
      ),
    }));
  }

  function toggleTopic(phaseId: number, topicName: string) {
    setState((current) => ({
      ...current,
      phases: current.phases.map((phase) =>
        phase.id === phaseId
          ? {
              ...phase,
              topics: phase.topics.map((topic) =>
                topic.name === topicName
                  ? { ...topic, checked: !topic.checked }
                  : topic,
              ),
            }
          : phase,
      ),
    }));
  }

  function toggleTarget(targetId: number) {
    setState((current) => ({
      ...current,
      targets: current.targets.map((target) =>
        target.id === targetId ? { ...target, done: !target.done } : target,
      ),
    }));
  }

  function addTarget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextLabel = targetDraft.trim();
    if (!nextLabel) {
      return;
    }

    setState((current) => ({
      ...current,
      targets: [
        ...current.targets,
        {
          id: Date.now(),
          label: nextLabel,
          done: false,
        },
      ],
    }));
    setTargetDraft("");
  }

  function removeTarget(targetId: number) {
    setState((current) => ({
      ...current,
      targets: current.targets.filter((target) => target.id !== targetId),
    }));
  }

  function rescheduleProblemRevision(
    problemId: number,
    response: "Easy" | "Hard",
  ) {
    setState((current) => ({
      ...current,
      problems: current.problems.map((problem) => {
        if (problem.id !== problemId || problem.status !== "Done") {
          return problem;
        }

        const interval = problem.intervalDays || 1;
        const nextInterval =
          response === "Easy" ? Math.max(2, Math.ceil(interval * 2)) : 1;

        return {
          ...problem,
          ease: response,
          intervalDays: nextInterval,
          nextReview: offsetIsoDate(nextInterval),
        };
      }),
    }));
  }

  function reviewPattern(patternSlug: string, response: "Easy" | "Hard") {
    setState((current) => ({
      ...current,
      patterns: current.patterns.map((pattern) => {
        if (slugifyPatternName(pattern.name) !== patternSlug) {
          return pattern;
        }

        const nextMastery = Math.max(
          0,
          Math.min(100, pattern.mastery + (response === "Easy" ? 12 : -8)),
        );
        const nextInterval = response === "Easy" ? 5 : 1;

        return {
          ...pattern,
          mastery: nextMastery,
          ease: response,
          lastReviewed: offsetIsoDate(0),
          nextReview: offsetIsoDate(nextInterval),
        };
      }),
    }));
  }

  return {
    isLoaded,
    isSignedIn,
    user,
    clerkLoadTimedOut,
    state,
    search,
    statusFilter,
    difficultyFilter,
    draft,
    targetDraft,
    solvedProblems,
    completionByDifficulty,
    revisionBuckets,
    patternBuckets,
    filteredProblems,
    topicsCovered,
    topicSummaries,
    accuracy,
    roadmapCompletion,
    completedToday,
    streak,
    longestStreak,
    activeDaysLast7,
    heatmapData,
    todayTargetProgress,
    patternMastery,
    weaknessAnalytics,
    setSearch,
    setStatusFilter,
    setDifficultyFilter,
    setTargetDraft,
    updateDraft,
    addProblem,
    addSheetProblem,
    toggleProblemStatus,
    updateProblemNote,
    toggleTopic,
    toggleTarget,
    addTarget,
    removeTarget,
    rescheduleProblemRevision,
    reviewPattern,
  };
}
