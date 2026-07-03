import { prisma } from "@/lib/db";
import {
  computeDomainScores,
  compositeScore,
  isAdarshReady,
  isSchemeEligible,
  scPercent,
} from "@/lib/score";
import VillageRadar from "@/components/charts/VillageRadar";
import ScoreBadge from "@/components/ScoreBadge";
import AssessmentToggle from "@/components/AssessmentToggle";
import { notFound } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function VillageDetail({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const village = await prisma.village.findUnique({ where: { id } });
  if (!village) notFound();

  const [domains, assessments] = await Promise.all([
    prisma.domain.findMany({ orderBy: { id: "asc" }, include: { indicators: true } }),
    prisma.assessment.findMany({
      where: { villageId: id },
      include: { indicator: { select: { id: true, name: true, domainId: true } } },
    }),
  ]);

  const ds = computeDomainScores(domains, assessments);
  const composite = compositeScore(ds);
  const ready = isAdarshReady(ds);
  const eligible = isSchemeEligible(village.scPopulation, village.totalPopulation);
  const scPct = scPercent(village.scPopulation, village.totalPopulation);
  const pendingCost = Math.round(ds.reduce((s, d) => s + d.gapCost, 0) * 10) / 10;
  const gapCount = assessments.filter((a) => !a.achieved).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/villages" className="text-sm text-blue-600 hover:underline">
            ← Back to registry
          </Link>
          <h1 className="text-2xl font-bold mt-1">{village.name}</h1>
          <p className="text-sm text-slate-500">
            {village.block} block · {village.district} district · {village.state}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ScoreBadge score={composite} />
          {ready ? (
            <span className="px-3 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold">
              ✅ Fit for Adarsh Gram Declaration
            </span>
          ) : (
            <span className="px-3 py-2 rounded-lg bg-slate-200 text-slate-700 text-sm">
              {gapCount} gaps pending before declaration
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="card p-4">
          <p className="text-xs text-slate-500">Population</p>
          <p className="text-xl font-bold">{village.totalPopulation.toLocaleString("en-IN")}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">SC Population</p>
          <p className="text-xl font-bold">
            {village.scPopulation.toLocaleString("en-IN")}{" "}
            <span className="text-sm text-slate-500">({scPct}%)</span>
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">PM-AJAY Eligible</p>
          <p className="text-xl font-bold">{eligible ? "Yes ✅" : "No ❌"}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Saturation Index</p>
          <p className="text-xl font-bold">{composite}%</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Pending Gap Cost</p>
          <p className="text-xl font-bold">₹{pendingCost} L</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Funds Allocated / Used</p>
          <p className="text-xl font-bold">
            ₹{village.fundsAllocated}L
            <span className="text-sm text-slate-500"> / ₹{village.fundsUtilized}L</span>
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-5">
          <h2 className="font-semibold mb-2">Domain Saturation Radar</h2>
          <VillageRadar data={ds.map((d) => ({ name: d.name, score: d.score }))} />
        </div>

        <div className="lg:col-span-2 space-y-4">
          {ds.map((d) => {
            const domain = domains.find((x) => x.id === d.domainId)!;
            const rows = assessments.filter((a) => a.indicator.domainId === d.domainId);
            return (
              <details key={d.domainId} className="card p-4" open={d.score < 100}>
                <summary className="cursor-pointer flex items-center justify-between">
                  <span className="font-medium">
                    {d.icon} {d.name}
                  </span>
                  <span className="flex items-center gap-3 text-sm">
                    {d.gapCost > 0 && (
                      <span className="text-amber-600">₹{d.gapCost}L needed</span>
                    )}
                    <span
                      className={`font-semibold ${
                        d.score >= 80 ? "text-green-600" : d.score >= 50 ? "text-amber-600" : "text-red-600"
                      }`}
                    >
                      {d.achieved}/{d.total} · {d.score}%
                    </span>
                  </span>
                </summary>
                <ul className="mt-3 space-y-2">
                  {rows.map((a) => {
                    const ind = domain.indicators.find((i) => i.id === a.indicatorId);
                    return (
                      <li
                        key={a.id}
                        className={`flex items-start justify-between gap-3 p-3 rounded-lg border ${
                          a.achieved ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium">{a.indicator.name}</p>
                          <p className="text-xs text-slate-500">Target: {ind?.target}</p>
                          {!a.achieved && (
                            <p className="text-xs text-red-700 mt-1">
                              Gap · est. ₹{a.estimatedCost}L · Funding: {a.fundingSource ?? "TBD"}
                            </p>
                          )}
                        </div>
                        <AssessmentToggle assessmentId={a.id} achieved={a.achieved} />
                      </li>
                    );
                  })}
                </ul>
              </details>
            );
          })}
        </div>
      </div>
    </div>
  );
}
