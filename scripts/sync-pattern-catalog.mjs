import { Client, ID, Query, TablesDB } from "node-appwrite";
import patternCatalogData from "../src/lib/pattern-catalog-data.json" with { type: "json" };

function readEnv(name) {
  return process.env[name]?.trim();
}

const endpoint = readEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT");
const projectId = readEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID");
const apiKey = readEnv("APPWRITE_API_KEY");
const databaseId = readEnv("APPWRITE_DATABASE_ID");
const tableId = readEnv("APPWRITE_PATTERN_QUESTIONS_TABLE_ID");

if (!endpoint || !projectId || !apiKey || !databaseId || !tableId) {
  throw new Error("Missing Appwrite environment for pattern catalog sync.");
}

const client = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId)
  .setKey(apiKey);

const tables = new TablesDB(client);

const existing = await tables.listRows({
  databaseId,
  tableId,
  queries: [Query.limit(5000)],
  total: false,
});

const existingByExternalId = new Map(
  existing.rows.map((row) => [row.externalId, row]),
);
const desiredIds = new Set(patternCatalogData.map((question) => question.externalId));

for (const question of patternCatalogData) {
  const existingRow = existingByExternalId.get(question.externalId);

  if (existingRow) {
    await tables.updateRow({
      databaseId,
      tableId,
      rowId: existingRow.$id,
      data: question,
    });
  } else {
    await tables.createRow({
      databaseId,
      tableId,
      rowId: ID.unique(),
      data: question,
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

console.log(`Synced ${patternCatalogData.length} pattern questions to Appwrite.`);
