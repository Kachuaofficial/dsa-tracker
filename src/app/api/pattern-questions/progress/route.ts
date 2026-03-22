import { auth } from "@clerk/nextjs/server";
import { ID, Models, Query } from "node-appwrite";
import { NextResponse } from "next/server";
import {
  getAppwriteTables,
  getPatternQuestionProgressConfig,
  isPatternQuestionProgressConfigured,
} from "@/lib/appwrite-server";

type ProgressRow = Models.Row & {
  userId: string;
  questionId: string;
  completed: boolean;
};

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isPatternQuestionProgressConfigured()) {
    return NextResponse.json({ progress: {} });
  }

  try {
    const tables = getAppwriteTables();
    const { databaseId, patternQuestionProgressTableId } =
      getPatternQuestionProgressConfig();
    const result = await tables.listRows<ProgressRow>({
      databaseId,
      tableId: patternQuestionProgressTableId,
      queries: [Query.equal("userId", [userId]), Query.limit(1000)],
      total: false,
    });

    const progress = Object.fromEntries(
      result.rows.map((row) => [row.questionId, row.completed]),
    );

    return NextResponse.json({ progress });
  } catch {
    return NextResponse.json(
      { error: "Failed to load question progress." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isPatternQuestionProgressConfigured()) {
    return NextResponse.json(
      { error: "Pattern question progress table is not configured." },
      { status: 503 },
    );
  }

  try {
    const body = (await request.json()) as {
      questionId?: string;
      completed?: boolean;
    };

    if (!body.questionId || typeof body.completed !== "boolean") {
      return NextResponse.json(
        { error: "Missing question progress payload." },
        { status: 400 },
      );
    }

    const tables = getAppwriteTables();
    const { databaseId, patternQuestionProgressTableId } =
      getPatternQuestionProgressConfig();
    const existing = await tables.listRows<ProgressRow>({
      databaseId,
      tableId: patternQuestionProgressTableId,
      queries: [
        Query.equal("userId", [userId]),
        Query.equal("questionId", [body.questionId]),
        Query.limit(1),
      ],
      total: false,
    });

    const data = {
      userId,
      questionId: body.questionId,
      completed: body.completed,
    };

    if (existing.rows[0]) {
      await tables.updateRow({
        databaseId,
        tableId: patternQuestionProgressTableId,
        rowId: existing.rows[0].$id,
        data,
      });
    } else {
      await tables.createRow({
        databaseId,
        tableId: patternQuestionProgressTableId,
        rowId: ID.unique(),
        data,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to save question progress." },
      { status: 500 },
    );
  }
}
