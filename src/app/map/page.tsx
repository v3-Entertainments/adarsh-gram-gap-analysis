"use client";

import dynamic from "next/dynamic";

const VillageMap = dynamic(() => import("@/components/VillageMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[70vh] card flex items-center justify-center text-slate-400">
      Loading map…
    </div>
  ),
});

export default function MapPage() {
  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">GIS Village Map</h1>
        <p className="text-sm text-slate-500">
          Villages coloured by saturation index — red markers need urgent intervention
        </p>
      </header>
      <div className="flex gap-4 text-xs">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-600 inline-block" /> ≥ 95% (Adarsh Ready)</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> 70–94%</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> 40–69%</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> &lt; 40% (Critical)</span>
      </div>
      <VillageMap />
    </div>
  );
}
