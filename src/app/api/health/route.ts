import { connection, NextResponse } from "next/server";
import { db } from "@/lib/db";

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
  } catch {
    return NextResponse.json(
      { ok: false, mode: "database", database: "error" },
      { status: 503 }
    );
  }
}
