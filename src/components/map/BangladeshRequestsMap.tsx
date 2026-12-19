"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { DonationRequest } from "@/types";

// Approximate district center coordinates (privacy-preserving area-level display only)
const DISTRICT_COORDS: Record<string, [number, number]> = {
  Dhaka: [23.8103, 90.4125],
  Chattogram: [22.3569, 91.7832],
  Rajshahi: [24.3745, 88.6042],
  Khulna: [22.8456, 89.5403],
  Sylhet: [24.8949, 91.8687],
  Barishal: [22.701, 90.3535],
  Rangpur: [25.7439, 89.2752],
  Mymensingh: [24.7471, 90.4203],
  Cumilla: [23.4607, 91.1809],
  Gazipur: [23.9999, 90.4203],
  Narayanganj: [23.6238, 90.5],
  Bogura: [24.8465, 89.3776],
};

export default function BangladeshRequestsMap({
  requests,
}: {
  requests: DonationRequest[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView([23.685, 90.3563], 7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing circle markers
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });

    // Group pending requests by district (area-level privacy)
    const byDistrict = new Map<string, DonationRequest[]>();
    for (const r of requests) {
      const list = byDistrict.get(r.recipientDistrict) ?? [];
      list.push(r);
      byDistrict.set(r.recipientDistrict, list);
    }

    byDistrict.forEach((list, district) => {
      const coords = DISTRICT_COORDS[district];
      if (!coords) return;
      const groups = Array.from(new Set(list.map((i) => i.bloodGroup))).join(", ");
      L.circleMarker(coords, {
        radius: Math.min(18, 8 + list.length * 2),
        color: "#D71920",
        fillColor: "#D71920",
        fillOpacity: 0.35,
        weight: 2,
      })
        .bindPopup(
          `<strong>${district}</strong><br/>${list.length} pending request(s)<br/>Groups: ${groups}`
        )
        .addTo(map);
    });
  }, [requests]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div>
          <h2 className="text-sm font-bold text-[#14243A]">
            Privacy-First Regional Blood Request Map
          </h2>
          <p className="text-[11px] text-slate-500">
            Shows district-level pending request clusters only — exact addresses &amp; donor
            locations are never exposed publicly.
          </p>
        </div>
      </div>
      <div ref={containerRef} className="h-72 w-full" />
    </div>
  );
}
