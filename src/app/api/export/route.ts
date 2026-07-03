import { prisma } from "@/lib/db";
import { computeDomainScores, compositeScore, scPercent, statusLabel } from "@/lib/score";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function csv(rows: (string | number)[][]) {
  return rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type") ?? "villages";

  const [villages, domains, assessments] = await Promise.all([
    prisma.village.findMany({ orderBy: { district: "asc" } }),
    prisma.domain.findMany(),
    prisma.assessment.findMany({
      include: {
        indicator: { select: { id: true, name: true, domainId: true } },
        village: { select: { name: true, district: true, block: true } },
      },
    }),
  ]);

  let body: string;
  let filename: string;

  if (type === "gaps") {
    const rows: (string | number)[][] = [
      ["Village", "District", "Block", "Domain", "Indicator", "Estimated Cost (Lakh)", "Funding Source", "Gap Note"],
    ];
    for (const a of assessments.filter((x) => !x.achieved)) {
      const domain = domains.find((d) => d.id === a.indicator.domainId);
      rows.push([
        a.village.name,
        a.village.district,
        a.village.block,
        domain?.name ?? "",
        a.indicator.name,
        a.estimatedCost,
        a.fundingSource ?? "TBD",
        a.gapNote ?? "",
      ]);
    }
    body = csv(rows);
    filename = "gap-register.csv";
  } else {
    const rows: (string | number)[][] = [
      ["Village", "State", "District", "Block", "Total Population", "SC Population", "SC %", "Saturation Index (%)", "Status", "Funds Allocated (L)", "Funds Utilized (L)"],
    ];
    for (const v of villages) {
      const ds = computeDomainScores(domains, assessments.filter((a) => a.villageId === v.id));
      const composite = compositeScore(ds);
      rows.push([
        v.name,
        v.state,
        v.district,
        v.block,
        v.totalPopulation,
        v.scPopulation,
        scPercent(v.scPopulation, v.totalPopulation),
        composite,
        statusLabel(composite).label,
        v.fundsAllocated,
        v.fundsUtilized,
      ]);
    }
    body = csv(rows);
    filename = "village-summary.csv";
  }

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
