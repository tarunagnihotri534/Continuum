import { NextResponse } from "next/server";
import { listAllSessions } from "@recoverpoint/core";

export async function GET() {
  try {
    const sessions = await listAllSessions();
    return NextResponse.json({ sessions });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message, sessions: [] }, { status: 500 });
  }
}
