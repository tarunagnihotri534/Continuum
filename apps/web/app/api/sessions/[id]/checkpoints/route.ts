import { NextRequest, NextResponse } from "next/server";
import { getCheckpoints } from "@recoverpoint/core";
import { runAgent } from "@/lib/agent";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sessionId = params.id?.trim();
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session id" }, { status: 400 });
  }

  try {
    const checkpoints = await getCheckpoints(sessionId);
    return NextResponse.json({ checkpoints });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message, checkpoints: [] }, { status: 500 });
  }
}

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
      { error: "Body must include { task: string; crashAtStep?: number }" },
      { status: 400 }
    );
  }

  const { task, crashAtStep } = body as { task: string; crashAtStep?: unknown };

  if (crashAtStep !== undefined && typeof crashAtStep !== "number") {
    return NextResponse.json({ error: "crashAtStep must be a number" }, { status: 400 });
  }

  try {
    const results = await runAgent({
      sessionId,
      task,
      crashAtStep: crashAtStep as number | undefined,
    });
    return NextResponse.json({ crashed: false, results });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ crashed: true, message });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const sessionId = params.id?.trim();
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session id" }, { status: 400 });
  }

  try {
    const { deleteCheckpoints } = await import("@recoverpoint/core");
    await deleteCheckpoints(sessionId);
    return NextResponse.json({ success: true, message: `Session ${sessionId} cleared` });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
