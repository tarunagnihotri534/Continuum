import { NextRequest, NextResponse } from "next/server";
import { runAgent } from "@/lib/agent";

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

  const { task, crashAtStep } = body as Record<string, unknown>;

  if (typeof task !== "string" || !task.trim()) {
    return NextResponse.json(
      { error: "Body must include { task: string; crashAtStep: number }" },
      { status: 400 }
    );
  }

  if (typeof crashAtStep !== "number" || crashAtStep < 1) {
    return NextResponse.json(
      { error: "crashAtStep must be a positive number" },
      { status: 400 }
    );
  }

  try {
    await runAgent({ sessionId, task, crashAtStep });
    return NextResponse.json({ crashed: false });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ crashed: true, message });
  }
}
