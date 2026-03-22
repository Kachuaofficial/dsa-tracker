import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPatternQuestionsBySlug } from "@/lib/pattern-questions-server";
import PatternQuestionsClient from "./pattern-questions-client";

function formatPatternName(slug: string) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function PatternDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const { slug } = await params;
  const questions = await getPatternQuestionsBySlug(slug);
  const patternName = questions[0]?.patternName ?? formatPatternName(slug);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#1d4ed81f,transparent_28%),radial-gradient(circle_at_right,#34d39914,transparent_24%),linear-gradient(180deg,#06111f_0%,#020617_45%,#02030a_100%)] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/30 hover:text-cyan-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to tracker
          </Link>
          <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-cyan-200">
            Pattern Drill
          </span>
        </div>

        <PatternQuestionsClient patternName={patternName} questions={questions} />
      </div>
    </main>
  );
}
