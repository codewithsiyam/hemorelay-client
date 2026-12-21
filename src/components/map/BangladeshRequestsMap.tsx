"use client";

import React, { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";
import { DISTRICT_COORDS } from "@/data/bangladesh";
import type { DonationRequest } from "@/types";

interface DistrictGroup {
  district: string;
  count: number;
  bloodGroups: string[];
}

export default function BangladeshRequestsMap({ requests }: { requests: DonationRequest[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const grouped = useMemo(() => {
    const byDistrict = new Map<string, { count: number; groups: Set<string> }>();
    for (const request of requests) {
      const entry = byDistrict.get(request.recipientDistrict) ?? {
        count: 0,
        groups: new Set<string>(),
      };
      entry.count += 1;
      entry.groups.add(request.bloodGroup);
      byDistrict.set(request.recipientDistrict, entry);
    }
    const mapped: DistrictGroup[] = [];
    const unmapped: string[] = [];
    byDistrict.forEach((entry, district) => {
      if (DISTRICT_COORDS[district]) {
        mapped.push({
          district,
          count: entry.count,
          bloodGroups: Array.from(entry.groups).sort(),
        });
      } else {
        unmapped.push(district);
      }
    });
    return { mapped, unmapped };
  }, [requests]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [23.685, 90.3563],
      zoom: 7,
      scrollWheelZoom: false,
      attributionControl: true,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    mapRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      markersLayerRef.current = null;
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (grouped.mapped.length === 0) {
      map.setView([23.685, 90.3563], 7, { animate: false });
      return;
    }

    const bounds = L.latLngBounds([]);
    for (const group of grouped.mapped) {
      const coords = DISTRICT_COORDS[group.district];
      if (!coords) continue;
      const latLng = L.latLng(coords[0], coords[1]);
      bounds.extend(latLng);

      // Build popup content via DOM APIs only (never interpolate strings into HTML).
      const popup = document.createElement("div");
      popup.className = "space-y-0.5 text-xs";

      const title = document.createElement("strong");
      title.textContent = group.district;
      popup.appendChild(title);

      const countLine = document.createElement("div");
      countLine.textContent = `${group.count} pending request${group.count === 1 ? "" : "s"}`;
      popup.appendChild(countLine);

      const groupsLine = document.createElement("div");
      groupsLine.textContent = `Blood groups needed: ${group.bloodGroups.join(", ")}`;
      popup.appendChild(groupsLine);

      L.circleMarker(latLng, {
        radius: Math.min(22, 8 + group.count * 2),
        color: "#B81234",
        fillColor: "#D7193F",
        fillOpacity: 0.45,
        weight: 2,
        className: "hr-map-marker",
      })
        .bindPopup(popup)
        .bindTooltip(`${group.district} · ${group.count} pending`, {
          direction: "top",
          offset: [0, -4],
          opacity: 0.95,
        })
        .addTo(layer);
    }

    map.fitBounds(bounds.pad(0.25), { maxZoom: 8, animate: false });
  }, [grouped]);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Regional Blood Request Map</h2>
            <p className="mt-0.5 max-w-xl text-[11px] leading-relaxed text-slate-500">
              District-level clusters of pending requests only — exact addresses and donor locations
              are never exposed publicly.
            </p>
          </div>
        </div>
        <dl className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <div className="rounded-full bg-rose-50 px-2.5 py-1 text-rose-800">
            <dt className="sr-only">Districts shown</dt>
            <dd>
              {grouped.mapped.length} district{grouped.mapped.length === 1 ? "" : "s"}
            </dd>
          </div>
          <div className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
            <dt className="sr-only">Requests plotted</dt>
            <dd>
              {grouped.mapped.reduce((sum, item) => sum + item.count, 0)} mapped request
              {grouped.mapped.reduce((sum, item) => sum + item.count, 0) === 1 ? "" : "s"}
            </dd>
          </div>
        </dl>
      </div>
      <div
        ref={containerRef}
        role="application"
        aria-label="Map of Bangladesh showing pending blood donation requests grouped by district"
        className="h-72 w-full bg-slate-100"
      />
      {grouped.unmapped.length > 0 && (
        <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-500">
          {grouped.unmapped.length} district{grouped.unmapped.length === 1 ? "" : "s"} without map
          coordinates: {grouped.unmapped.join(", ")}.
        </p>
      )}
    </section>
  );
}
