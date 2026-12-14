import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "../../../../lib/auth";
import { isDatabaseConfigured } from "../../../../lib/db";

const handlers = toNextJsHandler(auth);

function databaseRequired(): NextResponse | null {
  return isDatabaseConfigured
    ? null
    : NextResponse.json({ error: "Database not configured. Add DATABASE_URL and run the Phase 8 database setup." }, { status: 503 });
}

export async function GET(request: NextRequest) {
  const unavailable = databaseRequired();
  return unavailable || handlers.GET(request);
}

export async function POST(request: NextRequest) {
  const unavailable = databaseRequired();
  return unavailable || handlers.POST(request);
}
