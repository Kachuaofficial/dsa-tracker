import { Client, Databases, TablesDB } from "node-appwrite";

function readEnv(name: string) {
  return process.env[name]?.trim();
}

export function getAppwriteClient() {
  const endpoint = readEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT");
  const projectId = readEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID");
  const apiKey = readEnv("APPWRITE_API_KEY");

  if (!endpoint || !projectId || !apiKey) {
    throw new Error("Missing Appwrite server configuration.");
  }

  return new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
}

export function getAppwriteTables() {
  return new TablesDB(getAppwriteClient());
}

export function getLegacyDatabases() {
  return new Databases(getAppwriteClient());
}

export function isLegacyTrackerConfigured() {
  return Boolean(
    readEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT") &&
      readEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID") &&
      readEnv("APPWRITE_API_KEY") &&
      readEnv("APPWRITE_DATABASE_ID") &&
      readEnv("APPWRITE_TRACKER_COLLECTION_ID"),
  );
}

export function isNormalizedTrackerConfigured() {
  return Boolean(
    readEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT") &&
      readEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID") &&
      readEnv("APPWRITE_API_KEY") &&
      readEnv("APPWRITE_DATABASE_ID") &&
      readEnv("APPWRITE_PROBLEMS_TABLE_ID") &&
      readEnv("APPWRITE_ROADMAP_TABLE_ID") &&
      readEnv("APPWRITE_REVISIONS_TABLE_ID") &&
      readEnv("APPWRITE_NOTES_TABLE_ID") &&
      readEnv("APPWRITE_TARGETS_TABLE_ID") &&
      readEnv("APPWRITE_PATTERNS_TABLE_ID"),
  );
}

export function isPatternQuestionCatalogConfigured() {
  return Boolean(
    readEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT") &&
      readEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID") &&
      readEnv("APPWRITE_API_KEY") &&
      readEnv("APPWRITE_DATABASE_ID") &&
      readEnv("APPWRITE_PATTERN_QUESTIONS_TABLE_ID"),
  );
}

export function isPatternQuestionProgressConfigured() {
  return Boolean(
    readEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT") &&
      readEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID") &&
      readEnv("APPWRITE_API_KEY") &&
      readEnv("APPWRITE_DATABASE_ID") &&
      readEnv("APPWRITE_PATTERN_QUESTION_PROGRESS_TABLE_ID"),
  );
}

export function getLegacyTrackerConfig() {
  const databaseId = readEnv("APPWRITE_DATABASE_ID");
  const collectionId = readEnv("APPWRITE_TRACKER_COLLECTION_ID");

  if (!databaseId || !collectionId) {
    throw new Error("Missing legacy tracker collection identifiers.");
  }

  return { databaseId, collectionId };
}

export function getNormalizedTrackerConfig() {
  const databaseId = readEnv("APPWRITE_DATABASE_ID");
  const problemsTableId = readEnv("APPWRITE_PROBLEMS_TABLE_ID");
  const roadmapTableId = readEnv("APPWRITE_ROADMAP_TABLE_ID");
  const revisionsTableId = readEnv("APPWRITE_REVISIONS_TABLE_ID");
  const notesTableId = readEnv("APPWRITE_NOTES_TABLE_ID");
  const targetsTableId = readEnv("APPWRITE_TARGETS_TABLE_ID");
  const patternsTableId = readEnv("APPWRITE_PATTERNS_TABLE_ID");

  if (
    !databaseId ||
    !problemsTableId ||
    !roadmapTableId ||
    !revisionsTableId ||
    !notesTableId ||
    !targetsTableId ||
    !patternsTableId
  ) {
    throw new Error("Missing normalized tracker table identifiers.");
  }

  return {
    databaseId,
    problemsTableId,
    roadmapTableId,
    revisionsTableId,
    notesTableId,
    targetsTableId,
    patternsTableId,
  };
}

export function getPatternQuestionCatalogConfig() {
  const databaseId = readEnv("APPWRITE_DATABASE_ID");
  const patternQuestionsTableId = readEnv("APPWRITE_PATTERN_QUESTIONS_TABLE_ID");

  if (!databaseId || !patternQuestionsTableId) {
    throw new Error("Missing pattern questions table identifier.");
  }

  return {
    databaseId,
    patternQuestionsTableId,
  };
}

export function getPatternQuestionProgressConfig() {
  const databaseId = readEnv("APPWRITE_DATABASE_ID");
  const patternQuestionProgressTableId = readEnv(
    "APPWRITE_PATTERN_QUESTION_PROGRESS_TABLE_ID",
  );

  if (!databaseId || !patternQuestionProgressTableId) {
    throw new Error("Missing pattern question progress table identifier.");
  }

  return {
    databaseId,
    patternQuestionProgressTableId,
  };
}
