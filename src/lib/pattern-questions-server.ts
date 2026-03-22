import { Models, Query } from "node-appwrite";
import {
  getAppwriteTables,
  getPatternQuestionCatalogConfig,
  isPatternQuestionCatalogConfigured,
} from "@/lib/appwrite-server";
import type { PatternQuestion } from "@/lib/pattern-catalog";

type PatternQuestionRow = Models.Row & {
  externalId: string;
  patternSlug: string;
  patternName: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  source: string;
  href: string;
};

export async function getPatternQuestionsBySlug(slug: string) {
  if (!isPatternQuestionCatalogConfigured()) {
    return [];
  }

  const tables = getAppwriteTables();
  const { databaseId, patternQuestionsTableId } = getPatternQuestionCatalogConfig();
  const result = await tables.listRows<PatternQuestionRow>({
    databaseId,
    tableId: patternQuestionsTableId,
    queries: [Query.equal("patternSlug", [slug]), Query.limit(500)],
    total: false,
  });

  const rows = result.rows.map(
    (row): PatternQuestion => ({
      externalId: row.externalId,
      patternSlug: row.patternSlug,
      patternName: row.patternName,
      title: row.title,
      difficulty: row.difficulty,
      source: row.source,
      href: row.href,
    }),
  );

  return rows;
}
