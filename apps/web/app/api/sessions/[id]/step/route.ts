import { NextRequest, NextResponse } from "next/server";
import { executeSingleStep } from "@/lib/agent";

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

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Body must be a JSON object" }, { status: 400 });
  }

  const { task, step, crashAtStep } = body as Record<string, unknown>;

  if (typeof task !== "string" || !task.trim()) {
    return NextResponse.json({ error: "Task is required" }, { status: 400 });
  }

  if (typeof step !== "number" || step < 1 || step > 7) {
    return NextResponse.json({ error: "Step must be a number between 1 and 7" }, { status: 400 });
  }

  try {
    const result = await executeSingleStep({
      sessionId,
      task,
      step,
      crashAtStep: typeof crashAtStep === "number" ? crashAtStep : undefined,
    });
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
