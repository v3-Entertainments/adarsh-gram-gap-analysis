/**
 * Gap-score engine — the core of the platform.
 *
 * Based on PMAGY / PM-AJAY (Adarsh Gram component) guidelines:
 *  - A village qualifies for the scheme if SC population >= 40% and total population >= 500.
 *  - Need-assessment is carried out against monitorable indicators grouped
 *    into 10 socio-economic domains.
 *  - A village is fit for "Adarsh Gram" declaration when (almost) all
 *    monitorable indicators are saturated.
 */

export type AssessmentLite = {
  achieved: boolean;
  estimatedCost: number;
  indicator: { id: number; name: string; domainId: number };
};

export type DomainLite = { id: number; name: string; icon: string; weight: number };

export type DomainScore = {
  domainId: number;
  name: string;
  icon: string;
  weight: number;
  total: number;
  achieved: number;
  score: number; // 0-100 saturation
  gapCost: number; // ₹ lakhs pending
};

export function isSchemeEligible(scPopulation: number, totalPopulation: number) {
  const scPct = totalPopulation > 0 ? (scPopulation / totalPopulation) * 100 : 0;
  return scPct >= 40 && totalPopulation >= 500;
}

export function scPercent(scPopulation: number, totalPopulation: number) {
  return totalPopulation > 0 ? Math.round((scPopulation / totalPopulation) * 1000) / 10 : 0;
}

export function computeDomainScores(
  domains: DomainLite[],
  assessments: AssessmentLite[]
): DomainScore[] {
  return domains.map((d) => {
    const rows = assessments.filter((a) => a.indicator.domainId === d.id);
    const achieved = rows.filter((a) => a.achieved).length;
    const gapCost = rows
      .filter((a) => !a.achieved)
      .reduce((s, a) => s + a.estimatedCost, 0);
    return {
      domainId: d.id,
      name: d.name,
      icon: d.icon,
      weight: d.weight,
      total: rows.length,
      achieved,
      score: rows.length ? Math.round((achieved / rows.length) * 100) : 0,
      gapCost: Math.round(gapCost * 10) / 10,
    };
  });
}

/** Weighted composite saturation index (0–100). */
export function compositeScore(domainScores: DomainScore[]): number {
  const withData = domainScores.filter((d) => d.total > 0);
  const totalWeight = withData.reduce((s, d) => s + d.weight, 0);
  if (!totalWeight) return 0;
  const weighted = withData.reduce((s, d) => s + d.score * d.weight, 0);
  return Math.round(weighted / totalWeight);
}

/** Village is ready for Adarsh Gram declaration when saturation >= 95% and no domain is below 80%. */
export function isAdarshReady(domainScores: DomainScore[]): boolean {
  const composite = compositeScore(domainScores);
  return composite >= 95 && domainScores.every((d) => d.total === 0 || d.score >= 80);
}

/**
 * Priority index for fund allocation: villages with larger gaps AND larger
 * SC populations get intervention first. Higher = more urgent.
 */
export function priorityIndex(composite: number, scPopulation: number): number {
  return Math.round((100 - composite) * Math.log10(Math.max(scPopulation, 10)) * 10) / 10;
}

export function statusLabel(composite: number): { label: string; color: string } {
  if (composite >= 95) return { label: "Adarsh Ready", color: "green" };
  if (composite >= 70) return { label: "On Track", color: "blue" };
  if (composite >= 40) return { label: "Progressing", color: "amber" };
  return { label: "Critical Gaps", color: "red" };
}
