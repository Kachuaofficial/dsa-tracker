import patternCatalogData from "./pattern-catalog-data.json";

export type PatternQuestion = {
  externalId: string;
  patternSlug: string;
  patternName: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  source: string;
  href: string;
};

export function slugifyPatternName(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const patternQuestions = patternCatalogData as PatternQuestion[];
