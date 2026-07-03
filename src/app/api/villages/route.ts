import { prisma } from "@/lib/db";
import { computeDomainScores, compositeScore, scPercent } from "@/lib/score";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** GET /api/villages — list with computed scores (used by the GIS map) */
export async function GET() {
  const [villages, domains, assessments] = await Promise.all([
    prisma.village.findMany(),
    prisma.domain.findMany(),
    prisma.assessment.findMany({
      include: { indicator: { select: { id: true, name: true, domainId: true } } },
    }),
  ]);

  const rows = villages.map((v) => {
    const ds = computeDomainScores(
      domains,
      assessments.filter((a) => a.villageId === v.id)
    );
    const composite = compositeScore(ds);
    return {
      id: v.id,
      name: v.name,
      district: v.district,
      block: v.block,
      latitude: v.latitude,
      longitude: v.longitude,
      totalPopulation: v.totalPopulation,
      scPct: scPercent(v.scPopulation, v.totalPopulation),
      composite,
      gapCost: Math.round(ds.reduce((s, d) => s + d.gapCost, 0)),
    };
  });

  return NextResponse.json(rows);
}

/** POST /api/villages — register a new village + blank need-assessment */
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => null);
  if (!b?.name || !b?.district || !b?.block || !b?.totalPopulation || !b?.scPopulation) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  const village = await prisma.village.create({
    data: {
      name: String(b.name),
      state: String(b.state ?? "Tamil Nadu"),
      district: String(b.district),
      block: String(b.block),
      totalPopulation: Number(b.totalPopulation),
      scPopulation: Number(b.scPopulation),
      latitude: Number(b.latitude ?? 0),
      longitude: Number(b.longitude ?? 0),
    },
  });
  const indicators = await prisma.indicator.findMany({ select: { id: true } });
  await prisma.assessment.createMany({
    data: indicators.map((i) => ({ villageId: village.id, indicatorId: i.id, achieved: false })),
  });
  return NextResponse.json(village, { status: 201 });
}
