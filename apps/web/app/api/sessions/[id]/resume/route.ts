import { NextRequest, NextResponse } from "next/server";
import { getLatestCheckpoint } from "@recoverpoint/core";
import { resumeAgent, estimateSavings } from "@/lib/agent";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sessionId = params.id?.trim();
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    typeof (body as Record<string, unknown>).task !== "string"
  ) {
    return NextResponse.json(
      { error: "Body must include { task: string }" },
      { status: 400 }
    );
  }

  const { task } = body as { task: string };

  try {
    const latest = await getLatestCheckpoint(sessionId);
    if (!latest) {
      return NextResponse.json(
        { error: `No checkpoints found for session "${sessionId}"` },
        { status: 404 }
      );
    }

    const savings = estimateSavings(latest);
    const { resumedFromStep, results } = await resumeAgent(sessionId, task);
    return NextResponse.json({ resumedFromStep, results, savings });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
