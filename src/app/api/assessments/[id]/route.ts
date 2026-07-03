import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = await req.json().catch(() => ({}));
  const data: { achieved?: boolean; gapNote?: string; estimatedCost?: number; fundingSource?: string } = {};
  if (typeof body.achieved === "boolean") data.achieved = body.achieved;
  if (typeof body.gapNote === "string") data.gapNote = body.gapNote;
  if (typeof body.estimatedCost === "number") data.estimatedCost = body.estimatedCost;
  if (typeof body.fundingSource === "string") data.fundingSource = body.fundingSource;

  const updated = await prisma.assessment.update({ where: { id }, data });
  return NextResponse.json(updated);
}
