"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

type Row = { name: string; score: number };

export default function VillageRadar({ data }: { data: Row[] }) {
  const rows = data.map((d) => ({ ...d, short: d.name.split(" ")[0] }));
  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={rows} outerRadius="70%">
          <PolarGrid />
          <PolarAngleAxis dataKey="short" tick={{ fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
          <Radar dataKey="score" stroke="#FF9933" fill="#FF9933" fillOpacity={0.45} />
          <Tooltip formatter={(v: number) => [`${v}%`, "Saturation"]} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
