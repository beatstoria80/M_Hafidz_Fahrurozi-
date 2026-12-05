import { connection, NextResponse } from "next/server";
import {
  db,
  extractSafeDbErrorCode,
  hasDatabaseUrl,
  runWithAutoSchema,
} from "@/lib/db";

export async function GET() {
  await connection();

  if (!hasDatabaseUrl()) {
    return NextResponse.json({
      ok: true,
      mode: "dummy",
      database: "not-configured",
    });
  }

  try {
    await runWithAutoSchema(() => db.invitation.count(), 3000);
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
        code: extractSafeDbErrorCode(error),
      },
      { status: 503 }
    );
  }
}
