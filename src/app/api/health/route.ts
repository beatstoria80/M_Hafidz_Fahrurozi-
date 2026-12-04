import { connection, NextResponse } from "next/server";
import { db } from "@/lib/db";

function extractSafeErrorCode(error: unknown): string {
  if (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }
  if (error instanceof Error && error.name) {
    return error.name;
  }
  return "UNKNOWN";
}

export async function GET() {
  await connection();
  const hasDatabaseUrl = Boolean(
    process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0
  );

  if (!hasDatabaseUrl) {
    return NextResponse.json({
      ok: true,
      mode: "dummy",
      database: "not-configured",
    });
  }

  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      mode: "database",
      database: "connected",
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        mode: "database",
        database: "error",
        code: extractSafeErrorCode(error),
      },
      { status: 503 }
    );
  }
}
