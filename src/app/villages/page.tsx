import { prisma } from "@/lib/db";
import {
  computeDomainScores,
  compositeScore,
  isSchemeEligible,
  priorityIndex,
  scPercent,
} from "@/lib/score";
import ScoreBadge from "@/components/ScoreBadge";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function VillagesPage({
  searchParams,
}: {
  searchParams: { q?: string; district?: string; sort?: string };
}) {
  const q = searchParams.q?.trim() ?? "";
  const district = searchParams.district ?? "";

  const [villages, domains, assessments, districts] = await Promise.all([
    prisma.village.findMany({
      where: {
        ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
        ...(district ? { district } : {}),
      },
    }),
    prisma.domain.findMany(),
    prisma.assessment.findMany({
      include: { indicator: { select: { id: true, name: true, domainId: true } } },
    }),
    prisma.village.findMany({ distinct: ["district"], select: { district: true }, orderBy: { district: "asc" } }),
  ]);

  let rows = villages.map((v) => {
    const ds = computeDomainScores(
      domains,
      assessments.filter((a) => a.villageId === v.id)
    );
    const composite = compositeScore(ds);
    return {
      ...v,
      composite,
      scPct: scPercent(v.scPopulation, v.totalPopulation),
      eligible: isSchemeEligible(v.scPopulation, v.totalPopulation),
      priority: priorityIndex(composite, v.scPopulation),
      gapCost: Math.round(ds.reduce((s, d) => s + d.gapCost, 0)),
    };
  });

  const sort = searchParams.sort ?? "priority";
  rows = rows.sort((a, b) =>
    sort === "saturation" ? a.composite - b.composite : b.priority - a.priority
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Village Registry</h1>
          <p className="text-sm text-slate-500">
            {rows.length} SC-majority villages · need-assessment status
          </p>
        </div>
        <form className="flex gap-2" method="get">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search village..."
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          />
          <select
            name="district"
            defaultValue={district}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">All districts</option>
            {districts.map((d) => (
              <option key={d.district} value={d.district}>
                {d.district}
              </option>
            ))}
          </select>
          <button className="px-4 py-2 rounded-lg bg-navy text-white text-sm">Filter</button>
        </form>
      </header>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500 border-b">
              <th className="p-3">Village</th>
              <th className="p-3">District / Block</th>
              <th className="p-3">Population</th>
              <th className="p-3">SC %</th>
              <th className="p-3">Scheme Eligible</th>
              <th className="p-3">Saturation</th>
              <th className="p-3">Gap Cost (₹L)</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id} className="border-b last:border-0 hover:bg-slate-50">
                <td className="p-3 font-medium">
                  <Link href={`/villages/${v.id}`} className="text-blue-700 hover:underline">
                    {v.name}
                  </Link>
                </td>
                <td className="p-3">
                  {v.district}
                  <span className="text-slate-400"> / {v.block}</span>
                </td>
                <td className="p-3">{v.totalPopulation.toLocaleString("en-IN")}</td>
                <td className="p-3 font-medium">{v.scPct}%</td>
                <td className="p-3">{v.eligible ? "✅ Yes" : "❌ No"}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full ${
                          v.composite >= 70 ? "bg-green-500" : v.composite >= 40 ? "bg-amber-500" : "bg-red-500"
                        }`}
                        style={{ width: `${v.composite}%` }}
                      />
                    </div>
                    <span>{v.composite}%</span>
                  </div>
                </td>
                <td className="p-3">{v.gapCost}</td>
                <td className="p-3 font-semibold">{v.priority}</td>
                <td className="p-3">
                  <ScoreBadge score={v.composite} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
