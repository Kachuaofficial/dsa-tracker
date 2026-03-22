import { auth } from "@clerk/nextjs/server";
import { ID, Models, Query } from "node-appwrite";
import { NextResponse } from "next/server";
import {
  getAppwriteTables,
  getLegacyDatabases,
  getLegacyTrackerConfig,
  getNormalizedTrackerConfig,
  isLegacyTrackerConfigured,
  isNormalizedTrackerConfigured,
} from "@/lib/appwrite-server";
import { slugifyPatternName } from "@/lib/pattern-catalog";

type Difficulty = "Easy" | "Medium" | "Hard";
type ProblemStatus = "Done" | "To-Do";

type Problem = {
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

type Topic = {
  name: string;
  checked: boolean;
};

type Phase = {
  id: number;
  title: string;
  duration: string;
  description: string;
  topics: Topic[];
};

type DailyTarget = {
  id: number;
  label: string;
  done: boolean;
};

type PatternCard = {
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

type TrackerState = {
  problems: Problem[];
  phases: Phase[];
  targets: DailyTarget[];
  patterns: PatternCard[];
};

type LegacyTrackerDocument = Models.Document & {
  userId: string;
  state: string;
};

type BaseRow = Models.Row & {
  userId: string;
  externalId: string;
  sortOrder?: number;
};

type ProblemRow = BaseRow & {
  name: string;
  topic: string;
  difficulty: Difficulty;
  status: ProblemStatus;
  note?: string;
  completedOn?: string;
  nextReview?: string;
  intervalDays?: number;
  ease?: "Easy" | "Hard";
};

type RoadmapRow = BaseRow & {
  phaseId: number;
  phaseTitle: string;
  phaseDuration: string;
  phaseDescription: string;
  topicName: string;
  checked: boolean;
};



type TargetRow = BaseRow & {
  label: string;
  done: boolean;
};

type PatternRow = BaseRow & {
  name: string;
  category: string;
  summary: string;
  solvingPrompt: string;
  exampleProblems: string;
  mastery: number;
  nextReview: string;
  lastReviewed?: string;
  ease: "Easy" | "Hard";
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function offsetIsoDate(days: number) {
  const date = startOfDay(new Date());
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function defaultPatterns(): PatternCard[] {
  return [
    {
      id: 1,
      name: "Two Pointers",
      category: "Array Patterns",
      summary: "Use left and right pointers to shrink search space or compare mirrored positions in sorted data.",
      solvingPrompt: "Ask whether the array is sorted, whether moving one boundary improves the answer, and what invariant each pointer preserves.",
      exampleProblems: [
        "Pair with Target Sum (easy)",
        "Rearrange 0 and 1",
        "Remove Duplicates (easy)",
        "Squaring a Sorted Array (easy)",
        "Triplet Sum to Zero (medium)",
        "Triplet Sum Close to Target (medium)",
        "Triplets with Smaller Sum (medium)",
        "Subarrays with Product Less than a Target (medium)",
        "Dutch National Flag Problem (medium)",
        "Problem Challenge 1: Quadruple Sum to Target (medium)",
        "Problem Challenge 2: Comparing Strings containing Backspaces (medium)",
        "Problem Challenge 3: Minimum Window Sort (medium)"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(0),
      lastReviewed: offsetIsoDate(-2),
      ease: "Hard",
    },
    {
      id: 2,
      name: "Fast & Slow pointers",
      category: "Linked List Patterns",
      summary: "Move pointers at different speeds to detect cycles, meeting points, and middle nodes without extra memory.",
      solvingPrompt: "Check whether the structure is cyclic or position-based, then define what the fast pointer proves when it catches the slow one.",
      exampleProblems: [
        "LinkedList Cycle (easy)",
        "Start of LinkedList Cycle (medium)",
        "Happy Number (medium)",
        "FIND DUPLICATE NUMBER",
        "Middle of the LinkedList (easy)",
        "Problem Challenge 1: Palindrome LinkedList (medium)",
        "Problem Challenge 2: Rearrange a LinkedList (medium)",
        "Problem Challenge 3: Cycle in a Circular Array (hard)"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(2),
      lastReviewed: offsetIsoDate(-1),
      ease: "Easy",
    },
    {
      id: 3,
      name: "Sliding Window",
      category: "String + Array Patterns",
      summary: "Grow and shrink a window while maintaining counts, validity constraints, or maximum/minimum length.",
      solvingPrompt: "Define what makes the window valid, what data structure tracks it, and when the left edge must move.",
      exampleProblems: [
        "Maximum Sum Subarray of Size K (easy)",
        "Smallest Subarray with a given sum (easy)",
        "Longest Substring with K Distinct Characters (medium)",
        "Fruits into Baskets (medium)",
        "No-repeat Substring (hard)",
        "Longest Substring with Same Letters after Replacement (hard)",
        "Longest Subarray with Ones after Replacement (hard)",
        "Minimum size subarray SUM",
        "Minimum Size Substring (HARD)",
        "Problem Challenge 1: Permutation in a String (hard)",
        "Problem Challenge 2: String Anagrams (hard)",
        "Problem Challenge 4: Words Concatenation (hard)"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(-1),
      lastReviewed: offsetIsoDate(-4),
      ease: "Hard",
    },
    {
      id: 4,
      name: "Kadane pattern",
      category: "Optimization Patterns",
      summary: "Track the best running contribution and reset when the current prefix becomes harmful.",
      solvingPrompt: "At each index, decide whether to extend the previous subarray or start fresh from the current value.",
      exampleProblems: [
        "Maximum subarray sum",
        "Minimum Subarray Sum",
        "Maximum product subarray",
        "Maximum subarray sum with one deletion",
        "Maximum absolute sum of any subarray",
        "Maximum sum in circular array variant"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(1),
      lastReviewed: offsetIsoDate(-3),
      ease: "Hard",
    },
    {
      id: 5,
      name: "PREFIX SUM",
      category: "Hashing Patterns",
      summary: "Store cumulative totals so range queries and sum-frequency relationships become O(1) lookups.",
      solvingPrompt: "Write the target relation in terms of prefix[j] - prefix[i], then decide what map entry you need before visiting each index.",
      exampleProblems: [
        "Subarray Sum Equals K (EASY)",
        "Find Pivot Index (EASY)",
        "Subarray Sums Divisible By K (Med)",
        "Contiguous array (MED)",
        "Problem challenge: Shortest Subarray With Sum at Least K (HARD)",
        "Problem challenge: Count Range Sum (hard)"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(0),
      lastReviewed: offsetIsoDate(-5),
      ease: "Hard",
    },
    {
      id: 6,
      name: "Merge Intervals",
      category: "Interval Patterns",
      summary: "Sort by start time, then merge or compare overlapping ranges while carrying the active interval.",
      solvingPrompt: "Sort first, decide what overlap means, and define how the current interval absorbs or splits the next one.",
      exampleProblems: [
        "Merge Intervals (medium)",
        "Insert Interval (medium)",
        "Intervals Intersection (medium)",
        "Overlapping Intervals",
        "Problem Challenge 1: Minimum Meeting Rooms (hard)",
        "Problem Challenge 2: Maximum CPU Load (hard)",
        "Problem Challenge 3: Employee Free Time (hard)"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(3),
      lastReviewed: offsetIsoDate(-2),
      ease: "Easy",
    },
    {
      id: 7,
      name: "Cyclic Sort",
      category: "Sorting Patterns",
      summary: "Place numbers exactly at their equivalent indices when the array elements are bounded 1 to N.",
      solvingPrompt: "If numbers are in range [1, N], continue swapping the current value into its correct index `arr[arr[i]-1]` until it matches.",
      exampleProblems: [
        "Cyclic Sort (easy)",
        "Find the Missing Number (easy)",
        "Find all Missing Numbers (easy)",
        "Find the Duplicate Number (easy)",
        "Find all Duplicate Numbers (easy)",
        "Problem Challenge 1: Find the Corrupt Pair (easy)",
        "Problem Challenge 2: Find the Smallest Missing Positive Number (medium)",
        "Problem Challenge 3: Find the First K Missing Positive Numbers (hard)"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(1),
      lastReviewed: offsetIsoDate(-1),
      ease: "Hard",
    },
    {
      id: 8,
      name: "In-place Reversal of a LinkedList",
      category: "Linked List Patterns",
      summary: "Reverse specific links horizontally tracking previous, current, and next state without new allocations.",
      solvingPrompt: "Draw the prev, curr, next boxes carefully. Point curr.next to prev, then advance all to the right.",
      exampleProblems: [
        "Reverse a LinkedList (easy)",
        "Reverse a Sub-list (medium)",
        "Reverse List in Pairs (medium)",
        "Reverse every K-element Sub-list (hard)",
        "Reverse nodes in EVEN Length Groups (hard)",
        "Rotate a LinkedList (medium)"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(4),
      lastReviewed: offsetIsoDate(-1),
      ease: "Easy",
    },
    {
      id: 9,
      name: "Stack",
      category: "Linear Data Structure Patterns",
      summary: "Use a stack when the latest unresolved value must be matched, removed, or extended before earlier values.",
      solvingPrompt: "Ask whether you need last-in-first-out order, a monotonic stack, or delimiter matching before writing loops.",
      exampleProblems: [
        "Remove All Adjacent Duplicates in String",
        "Valid Parentheses",
        "Next Greater Element II",
        "Daily Temperatures",
        "Simplify Path",
        "Remove K Digits"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(2),
      lastReviewed: offsetIsoDate(-2),
      ease: "Easy",
    },
    {
      id: 10,
      name: "Hash Maps",
      category: "Lookup Patterns",
      summary: "Store counts, first positions, or complements so repeated lookups stay O(1) and the loop stays simple.",
      solvingPrompt: "Decide what key should be remembered before or after each step, then use the map to avoid nested scans.",
      exampleProblems: [
        "First Unique Character in a String",
        "Maximum Number of Balloons",
        "Longest Palindrome",
        "Ransom Note"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(1),
      lastReviewed: offsetIsoDate(-3),
      ease: "Easy",
    },
    {
      id: 11,
      name: "Binary Search",
      category: "Search Patterns",
      summary: "Shrink the answer space by checking a middle candidate and using a monotonic rule to discard half the search region.",
      solvingPrompt: "Identify the sorted range or monotonic condition first, then define how a true or false check moves low and high.",
      exampleProblems: [
        "Binary Search",
        "Find First and Last Position of Element in Sorted Array",
        "Search in Rotated Sorted Array",
        "Koko Eating Bananas",
        "Capacity to Ship Packages Within D Days",
        "Median of Two Sorted Arrays"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(0),
      lastReviewed: offsetIsoDate(-4),
      ease: "Hard",
    },
    {
      id: 12,
      name: "Heap Pattern",
      category: "Priority Queue Patterns",
      summary: "Use a heap when you repeatedly need the smallest, largest, or next best element without re-sorting the full list.",
      solvingPrompt: "Choose whether you need a min-heap, max-heap, or two heaps, then define what each push or pop represents.",
      exampleProblems: [
        "Kth Largest Element in an Array",
        "Top K Frequent Elements",
        "K Closest Points to Origin",
        "Task Scheduler",
        "Find Median from Data Stream",
        "Sliding Window Median"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(3),
      lastReviewed: offsetIsoDate(-2),
      ease: "Hard",
    },
    {
      id: 13,
      name: "Recursion and Backtracking",
      category: "Decision Tree Patterns",
      summary: "Build answers step by step, recurse on the remaining choices, and undo work cleanly when exploring branches.",
      solvingPrompt: "Write the base case first, decide what one recursive call represents, and make every choice reversible.",
      exampleProblems: [
        "Generate Parentheses",
        "Letter Combinations of a Phone Number",
        "Permutations",
        "Combination Sum",
        "Palindrome Partitioning"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(2),
      lastReviewed: offsetIsoDate(-2),
      ease: "Hard",
    },
    {
      id: 14,
      name: "Tree Pattern",
      category: "Tree Traversal Patterns",
      summary: "Traverse trees with DFS or BFS, compute answers from child subtrees, and track path state only when the question needs it.",
      solvingPrompt: "Start by asking whether the task is traversal, validation, path building, or construction, then choose DFS or BFS deliberately.",
      exampleProblems: [
        "Binary Tree Level Order Traversal",
        "Lowest Common Ancestor of a Binary Tree",
        "Validate Binary Search Tree",
        "Path Sum",
        "Diameter of Binary Tree",
        "Serialize and Deserialize Binary Tree"
      ],
      mastery: 0,
      nextReview: offsetIsoDate(1),
      lastReviewed: offsetIsoDate(-3),
      ease: "Hard",
    }
  ];
}

function mergePatternsWithDefaults(patterns: PatternCard[]) {
  const defaultPatternsList = defaultPatterns();
  const defaultSlugs = new Set(
    defaultPatternsList.map((pattern) => slugifyPatternName(pattern.name)),
  );
  const existingBySlug = new Map(
    patterns.map((pattern) => [slugifyPatternName(pattern.name), pattern]),
  );

  const mergedDefaults = defaultPatternsList.map(
    (pattern) => existingBySlug.get(slugifyPatternName(pattern.name)) ?? pattern,
  );

  const extraPatterns = patterns.filter(
    (pattern) => !defaultSlugs.has(slugifyPatternName(pattern.name)),
  );

  return [...mergedDefaults, ...extraPatterns].map((pattern, index) => ({
    ...pattern,
    id: index + 1,
  }));
}

function ensureStateShape(input: Partial<TrackerState> | null | undefined): TrackerState {
  return {
    problems: input?.problems ?? [],
    phases: input?.phases ?? [],
    targets: input?.targets ?? [],
    patterns: mergePatternsWithDefaults(input?.patterns ?? []),
  };
}

function createSeedState(): TrackerState {
  return {
    problems: [],
    phases: [],
    targets: [],
    patterns: defaultPatterns(),
  };
}

async function loadLegacyState(userId: string) {
  if (!isLegacyTrackerConfigured()) {
    return null;
  }

  const databases = getLegacyDatabases();
  const { databaseId, collectionId } = getLegacyTrackerConfig();
  const result = await databases.listDocuments<LegacyTrackerDocument>(
    databaseId,
    collectionId,
    [Query.equal("userId", [userId]), Query.limit(1)],
  );
  const document = result.documents[0];

  if (!document) {
    return null;
  }

  return ensureStateShape(JSON.parse(document.state) as Partial<TrackerState>);
}

async function syncRows<Row extends BaseRow>(
  tableId: string,
  userId: string,
  rows: Array<Record<string, unknown> & { externalId: string }>,
) {
  const tables = getAppwriteTables();
  const { databaseId } = getNormalizedTrackerConfig();
  const existing = await tables.listRows<Row>({
    databaseId,
    tableId,
    queries: [Query.equal("userId", [userId]), Query.limit(5000)],
    total: false,
  });

  const existingByExternalId = new Map(
    existing.rows.map((row) => [row.externalId, row]),
  );
  const desiredIds = new Set(rows.map((row) => row.externalId));

  for (const row of rows) {
    const existingRow = existingByExternalId.get(row.externalId);
    if (existingRow) {
      await tables.updateRow({
        databaseId,
        tableId,
        rowId: existingRow.$id,
        data: row,
      });
    } else {
      await tables.createRow({
        databaseId,
        tableId,
        rowId: ID.unique(),
        data: row,
      });
    }
  }

  for (const row of existing.rows) {
    if (!desiredIds.has(row.externalId)) {
      await tables.deleteRow({
        databaseId,
        tableId,
        rowId: row.$id,
      });
    }
  }
}

async function loadNormalizedState(userId: string) {
  const tables = getAppwriteTables();
  const config = getNormalizedTrackerConfig();

  const [problemsRes, roadmapRes, targetsRes, patternsRes] =
    await Promise.all([
      tables.listRows<ProblemRow>({
        databaseId: config.databaseId,
        tableId: config.problemsTableId,
        queries: [Query.equal("userId", [userId]), Query.limit(5000)],
        total: false,
      }),
      tables.listRows<RoadmapRow>({
        databaseId: config.databaseId,
        tableId: config.roadmapTableId,
        queries: [Query.equal("userId", [userId]), Query.limit(5000)],
        total: false,
      }),
      tables.listRows<TargetRow>({
        databaseId: config.databaseId,
        tableId: config.targetsTableId,
        queries: [Query.equal("userId", [userId]), Query.limit(5000)],
        total: false,
      }),
      tables.listRows<PatternRow>({
        databaseId: config.databaseId,
        tableId: config.patternsTableId,
        queries: [Query.equal("userId", [userId]), Query.limit(5000)],
        total: false,
      }),
    ]);

  const problemsRows = [...problemsRes.rows].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  );
  const roadmapRows = [...roadmapRes.rows].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  );
  const targetRows = [...targetsRes.rows].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  );
  const patternRows = [...patternsRes.rows].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  );

  const phasesMap = new Map<number, Phase>();
  for (const row of roadmapRows) {
    if (!phasesMap.has(row.phaseId)) {
      phasesMap.set(row.phaseId, {
        id: row.phaseId,
        title: row.phaseTitle,
        duration: row.phaseDuration,
        description: row.phaseDescription,
        topics: [],
      });
    }
    phasesMap.get(row.phaseId)?.topics.push({
      name: row.topicName,
      checked: row.checked,
    });
  }

  return ensureStateShape({
    problems: problemsRows.map((row) => ({
      id: Number(row.externalId),
      name: row.name,
      topic: row.topic,
      difficulty: row.difficulty,
      status: row.status,
      note: row.note ?? "",
      completedOn: row.completedOn || undefined,
      nextReview: row.nextReview || undefined,
      intervalDays: row.intervalDays || undefined,
      ease: row.ease || undefined,
    })),
    phases: Array.from(phasesMap.values()).sort((a, b) => a.id - b.id),
    targets: targetRows.map((row) => ({
      id: Number(row.externalId),
      label: row.label,
      done: row.done,
    })),
    patterns: patternRows.map((row) => ({
      id: Number(row.externalId),
      name: row.name,
      category: row.category,
      summary: row.summary,
      solvingPrompt: row.solvingPrompt,
      exampleProblems: JSON.parse(row.exampleProblems) as string[],
      mastery: row.mastery,
      nextReview: row.nextReview,
      lastReviewed: row.lastReviewed || undefined,
      ease: row.ease,
    })),
  });
}

async function saveNormalizedState(userId: string, state: TrackerState) {
  const config = getNormalizedTrackerConfig();

  await Promise.all([
    syncRows<ProblemRow>(
      config.problemsTableId,
      userId,
      state.problems.map((problem, index) => ({
        userId,
        externalId: String(problem.id),
        name: problem.name,
        topic: problem.topic,
        difficulty: problem.difficulty,
        status: problem.status,
        note: problem.note,
        completedOn: problem.completedOn ?? "",
        nextReview: problem.nextReview ?? "",
        intervalDays: problem.intervalDays ?? 0,
        ease: problem.ease ?? "Hard",
        sortOrder: index,
      })),
    ),
    syncRows<RoadmapRow>(
      config.roadmapTableId,
      userId,
      state.phases.flatMap((phase, phaseIndex) =>
        phase.topics.map((topic, topicIndex) => ({
          userId,
          externalId: `${phase.id}-${topic.name}`,
          phaseId: phase.id,
          phaseTitle: phase.title,
          phaseDuration: phase.duration,
          phaseDescription: phase.description,
          topicName: topic.name,
          checked: topic.checked,
          sortOrder: phaseIndex * 100 + topicIndex,
        })),
      ),
    ),
    syncRows<TargetRow>(
      config.targetsTableId,
      userId,
      state.targets.map((target, index) => ({
        userId,
        externalId: String(target.id),
        label: target.label,
        done: target.done,
        sortOrder: index,
      })),
    ),
    syncRows<PatternRow>(
      config.patternsTableId,
      userId,
      state.patterns.map((pattern, index) => ({
        userId,
        externalId: String(pattern.id),
        name: pattern.name,
        category: pattern.category,
        summary: pattern.summary,
        solvingPrompt: pattern.solvingPrompt,
        exampleProblems: JSON.stringify(pattern.exampleProblems),
        mastery: pattern.mastery,
        nextReview: pattern.nextReview,
        lastReviewed: pattern.lastReviewed ?? "",
        ease: pattern.ease,
        sortOrder: index,
      })),
    ),
  ]);
}

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    if (isNormalizedTrackerConfigured()) {
      const state = await loadNormalizedState(userId);
      const hasData =
        state.problems.length ||
        state.phases.length ||
        state.targets.length ||
        state.patterns.length;

      if (hasData) {
        if (state.patterns.length === 0) {
          state.patterns = defaultPatterns();
          await saveNormalizedState(userId, state);
        }
        return NextResponse.json({ state, mode: "normalized" });
      }

      const legacyState = await loadLegacyState(userId);
      if (legacyState) {
        await saveNormalizedState(userId, legacyState);
        return NextResponse.json({ state: legacyState, mode: "migrated" });
      }

      const seedState = createSeedState();
      await saveNormalizedState(userId, seedState);
      return NextResponse.json({ state: seedState, mode: "seeded" });
    }

    const legacyState = await loadLegacyState(userId);
    if (legacyState) {
      if (legacyState.patterns.length === 0) {
        legacyState.patterns = defaultPatterns();
      }
      return NextResponse.json({ state: legacyState, mode: "legacy" });
    }

    return NextResponse.json({ state: null, mode: "legacy" });
  } catch {
    return NextResponse.json(
      { error: "Failed to load tracker state." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { state?: TrackerState };

    if (!body.state) {
      return NextResponse.json(
        { error: "Missing state payload." },
        { status: 400 },
      );
    }

    const state = ensureStateShape(body.state);

    if (isNormalizedTrackerConfigured()) {
      await saveNormalizedState(userId, state);
      return NextResponse.json({ ok: true, mode: "normalized" });
    }

    if (isLegacyTrackerConfigured()) {
      const databases = getLegacyDatabases();
      const { databaseId, collectionId } = getLegacyTrackerConfig();
      const result = await databases.listDocuments<LegacyTrackerDocument>(
        databaseId,
        collectionId,
        [Query.equal("userId", [userId]), Query.limit(1)],
      );
      const payload = {
        userId,
        state: JSON.stringify(state),
      };

      if (result.documents[0]) {
        await databases.updateDocument(
          databaseId,
          collectionId,
          result.documents[0].$id,
          payload,
        );
      } else {
        await databases.createDocument(
          databaseId,
          collectionId,
          ID.unique(),
          payload,
        );
      }

      return NextResponse.json({ ok: true, mode: "legacy" });
    }

    return NextResponse.json(
      { error: "Appwrite configuration is incomplete." },
      { status: 503 },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to save tracker state." },
      { status: 500 },
    );
  }
}
