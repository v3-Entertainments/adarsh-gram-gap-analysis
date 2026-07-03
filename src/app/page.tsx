import { prisma } from "@/lib/db";
import {
  computeDomainScores,
  compositeScore,
  priorityIndex,
  scPercent,
  statusLabel,
} from "@/lib/score";
import StatCard from "@/components/StatCard";
import DomainBarChart from "@/components/charts/DomainBarChart";
import StatusPie from "@/components/charts/StatusPie";
import ScoreBadge from "@/components/ScoreBadge";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [villages, domains, assessments] = await Promise.all([
    prisma.village.findMany(),
    prisma.domain.findMany({ orderBy: { id: "asc" } }),
    prisma.assessment.findMany({
      include: { indicator: { select: { id: true, name: true, domainId: true } } },
    }),
  ]);

  const perVillage = villages.map((v) => {
    const rows = assessments.filter((a) => a.villageId === v.id);
    const ds = computeDomainScores(domains, rows);
    const composite = compositeScore(ds);
    return {
      ...v,
      composite,
      scPct: scPercent(v.scPopulation, v.totalPopulation),
      priority: priorityIndex(composite, v.scPopulation),
      gapCost: ds.reduce((s, d) => s + d.gapCost, 0),
      status: statusLabel(composite),
    };
  });

  const declared = perVillage.filter((v) => v.composite >= 95).length;
  const critical = perVillage.filter((v) => v.composite < 40).length;
  const avg = perVillage.length
    ? Math.round(perVillage.reduce((s, v) => s + v.composite, 0) / perVillage.length)
    : 0;
  const totalGapCost = Math.round(perVillage.reduce((s, v) => s + v.gapCost, 0));

  // domain-wise saturation across all villages
  const domainAgg = domains.map((d) => {
    const rows = assessments.filter((a) => a.indicator.domainId === d.id);
    const achieved = rows.filter((a) => a.achieved).length;
    return {
      name: d.name,
      icon: d.icon,
      score: rows.length ? Math.round((achieved / rows.length) * 100) : 0,
      gapCost: Math.round(rows.filter((a) => !a.achieved).reduce((s, a) => s + a.estimatedCost, 0)),
    };
  });

  const statusCounts = [
    { name: "Adarsh Ready", value: perVillage.filter((v) => v.composite >= 95).length, fill: "#16a34a" },
    { name: "On Track", value: perVillage.filter((v) => v.composite >= 70 && v.composite < 95).length, fill: "#2563eb" },
    { name: "Progressing", value: perVillage.filter((v) => v.composite >= 40 && v.composite < 70).length, fill: "#d97706" },
    { name: "Critical Gaps", value: perVillage.filter((v) => v.composite < 40).length, fill: "#dc2626" },
  ];

  const priorityList = [...perVillage].sort((a, b) => b.priority - a.priority).slice(0, 8);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">National Dashboard</h1>
        <p className="text-sm text-slate-500">
          Gap analysis of SC-majority villages under PM-AJAY (Adarsh Gram component)
        </p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Villages Covered" value={String(villages.length)} icon="🏘️" />
        <StatCard label="Adarsh-Ready" value={String(declared)} icon="✅" accent="text-green-600" />
        <StatCard label="Critical Gap Villages" value={String(critical)} icon="🚨" accent="text-red-600" />
        <StatCard label="Avg Saturation Index" value={`${avg}%`} icon="📈" />
        <StatCard label="Pending Gap Cost" value={`₹${totalGapCost} L`} icon="💰" accent="text-amber-600" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-semibold mb-1">Domain-wise Saturation (All Villages)</h2>
          <p className="text-xs text-slate-500 mb-4">
            % of monitorable indicators achieved per PMAGY domain
          </p>
          <DomainBarChart data={domainAgg} />
        </div>
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Village Status Distribution</h2>
          <StatusPie data={statusCounts} />
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold">Intervention Priority Ranking</h2>
            <p className="text-xs text-slate-500">
              Ranked by gap severity × SC population — where funds should go first
            </p>
          </div>
          <Link href="/villages" className="text-sm text-blue-600 hover:underline">
            View all villages →
          </Link>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b">
              <th className="py-2 pr-4">#</th>
              <th className="py-2 pr-4">Village</th>
              <th className="py-2 pr-4">District</th>
              <th className="py-2 pr-4">SC %</th>
              <th className="py-2 pr-4">Saturation</th>
              <th className="py-2 pr-4">Gap Cost (₹L)</th>
              <th className="py-2 pr-4">Priority Index</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {priorityList.map((v, i) => (
              <tr key={v.id} className="border-b last:border-0 hover:bg-slate-50">
                <td className="py-2 pr-4 font-semibold text-slate-400">{i + 1}</td>
                <td className="py-2 pr-4 font-medium">
                  <Link href={`/villages/${v.id}`} className="text-blue-700 hover:underline">
                    {v.name}
                  </Link>
                </td>
                <td className="py-2 pr-4">{v.district}</td>
                <td className="py-2 pr-4">{v.scPct}%</td>
                <td className="py-2 pr-4">{v.composite}%</td>
                <td className="py-2 pr-4">{Math.round(v.gapCost)}</td>
                <td className="py-2 pr-4 font-semibold">{v.priority}</td>
                <td className="py-2">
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
