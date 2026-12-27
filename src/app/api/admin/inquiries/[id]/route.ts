import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getRepository } from "@/lib/db";
import { adminUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

function parseId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const numericId = parseId(id);
  if (!numericId) return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });

  const repo = await getRepository();
  const detail = await repo.getById(numericId);
  if (!detail) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });

  return NextResponse.json({ inquiry: detail });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const numericId = parseId(id);
  if (!numericId) return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = adminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const repo = await getRepository();
  const updated = await repo.update(numericId, parsed.data);
  if (!updated) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });

  return NextResponse.json({ inquiry: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const numericId = parseId(id);
  if (!numericId) return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });

  const repo = await getRepository();
  const removed = await repo.delete(numericId);
  if (!removed) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}
