import { prisma } from "@/lib/db";
import { computeDomainScores, compositeScore } from "@/lib/score";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const [domains, assessments, villages] = await Promise.all([
    prisma.domain.findMany({ orderBy: { id: "asc" } }),
    prisma.assessment.findMany({
      include: { indicator: { select: { id: true, name: true, domainId: true } } },
    }),
    prisma.village.findMany(),
  ]);

  // district-wise summary
  const districts = Array.from(new Set(villages.map((v) => v.district))).sort();
  const districtRows = districts.map((d) => {
    const vs = villages.filter((v) => v.district === d);
    const scores = vs.map((v) =>
      compositeScore(computeDomainScores(domains, assessments.filter((a) => a.villageId === v.id)))
    );
    const avg = Math.round(scores.reduce((s, x) => s + x, 0) / scores.length);
    const gapCost = Math.round(
      assessments
        .filter((a) => !a.achieved && vs.some((v) => v.id === a.villageId))
        .reduce((s, a) => s + a.estimatedCost, 0)
    );
    return { district: d, villages: vs.length, avg, ready: scores.filter((s) => s >= 95).length, gapCost };
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Reports &amp; Exports</h1>
          <p className="text-sm text-slate-500">
            District-wise progress and downloadable Village Development Plan (VDP) data
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/export?type=villages"
            className="px-4 py-2 rounded-lg bg-navy text-white text-sm"
          >
            ⬇ Export Village Summary (CSV)
          </a>
          <a
            href="/api/export?type=gaps"
            className="px-4 py-2 rounded-lg bg-saffron text-slate-900 text-sm font-medium"
          >
            ⬇ Export Gap Register (CSV)
          </a>
        </div>
      </header>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500 border-b">
              <th className="p-3">District</th>
              <th className="p-3">Villages</th>
              <th className="p-3">Avg Saturation</th>
              <th className="p-3">Adarsh-Ready</th>
              <th className="p-3">Pending Gap Cost (₹L)</th>
            </tr>
          </thead>
          <tbody>
            {districtRows.map((r) => (
              <tr key={r.district} className="border-b last:border-0 hover:bg-slate-50">
                <td className="p-3 font-medium">{r.district}</td>
                <td className="p-3">{r.villages}</td>
                <td className="p-3">{r.avg}%</td>
                <td className="p-3">{r.ready}</td>
                <td className="p-3">{r.gapCost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card p-5 text-sm text-slate-600 space-y-2">
        <h2 className="font-semibold text-slate-900">About these reports</h2>
        <p>
          The <b>Village Summary</b> export contains population, SC%, saturation index and status
          for every village — useful for state-level review meetings.
        </p>
        <p>
          The <b>Gap Register</b> export lists every unachieved monitorable indicator with its
          estimated cost and convergence funding source — this is the input for the Village
          Development Plan (VDP) under PM-AJAY.
        </p>
      </div>
    </div>
  );
}
