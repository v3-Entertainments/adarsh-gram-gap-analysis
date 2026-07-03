"use client";

import { useEffect, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Link from "next/link";

type VillagePoint = {
  id: number;
  name: string;
  district: string;
  block: string;
  latitude: number;
  longitude: number;
  totalPopulation: number;
  scPct: number;
  composite: number;
  gapCost: number;
};

function color(score: number) {
  if (score >= 95) return "#16a34a";
  if (score >= 70) return "#2563eb";
  if (score >= 40) return "#d97706";
  return "#dc2626";
}

export default function VillageMap() {
  const [villages, setVillages] = useState<VillagePoint[]>([]);

  useEffect(() => {
    fetch("/api/villages")
      .then((r) => r.json())
      .then(setVillages)
      .catch(() => setVillages([]));
  }, []);

  return (
    <div className="card overflow-hidden">
      <MapContainer
        center={[10.8, 78.4]}
        zoom={7}
        style={{ height: "70vh", width: "100%" }}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {villages.map((v) => (
          <CircleMarker
            key={v.id}
            center={[v.latitude, v.longitude]}
            radius={9}
            pathOptions={{ color: color(v.composite), fillColor: color(v.composite), fillOpacity: 0.85 }}
          >
            <Popup>
              <div className="text-sm space-y-1">
                <p className="font-bold">{v.name}</p>
                <p>{v.block}, {v.district}</p>
                <p>Population: {v.totalPopulation.toLocaleString("en-IN")} · SC: {v.scPct}%</p>
                <p>Saturation: <b>{v.composite}%</b> · Gap cost: ₹{v.gapCost}L</p>
                <Link href={`/villages/${v.id}`} className="text-blue-600 underline">
                  Open need-assessment →
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
