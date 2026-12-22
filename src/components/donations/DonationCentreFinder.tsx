"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  Droplets,
  ExternalLink,
  HeartHandshake,
  Info,
  MapPin,
  Navigation,
} from "lucide-react";
import { DISTRICTS } from "@/data/bangladesh";
import { cn } from "@/lib/utils";

type CentreKey = "blood-bank" | "transfusion" | "hospital" | "red-crescent";

const CENTRES: Array<{
  key: CentreKey;
  label: string;
  shortLabel: string;
  query: string;
  description: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>;
  accent: string;
  iconWrap: string;
}> = [
  {
    key: "blood-bank",
    label: "Blood banks",
    shortLabel: "Blood bank",
    query: "blood bank",
    description: "Licensed blood banks that collect, test, and store blood bags.",
    icon: Droplets,
    accent: "text-rose-700",
    iconWrap: "bg-rose-50 text-rose-700 ring-rose-100",
  },
  {
    key: "transfusion",
    label: "Transfusion centres",
    shortLabel: "Transfusion centre",
    query: "blood transfusion centre",
    description: "Hospital-based transfusion units that cross-match and issue blood.",
    icon: HeartHandshake,
    accent: "text-sky-700",
    iconWrap: "bg-sky-50 text-sky-700 ring-sky-100",
  },
  {
    key: "hospital",
    label: "Hospitals",
    shortLabel: "Hospital",
    query: "hospital",
    description: "District and private hospitals with emergency blood arrangements.",
    icon: Building2,
    accent: "text-indigo-700",
    iconWrap: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  },
  {
    key: "red-crescent",
    label: "Red Crescent units",
    shortLabel: "Red Crescent",
    query: "Bangladesh Red Crescent Society",
    description: "Red Crescent Society branches that run voluntary blood programmes.",
    icon: MapPin,
    accent: "text-emerald-700",
    iconWrap: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
];

function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function DonationCentreFinder() {
  const [district, setDistrict] = useState("Dhaka");
  const [selected, setSelected] = useState<Record<CentreKey, boolean>>({
    "blood-bank": true,
    transfusion: true,
    hospital: false,
    "red-crescent": false,
  });

  const links = useMemo(
    () =>
      CENTRES.filter((centre) => selected[centre.key]).map((centre) => {
        const query = `${centre.query} near ${district}, Bangladesh`;
        return { ...centre, query, href: mapsSearchUrl(query) };
      }),
    [district, selected]
  );

  const mapEmbedSrc = links[0]
    ? `https://maps.google.com/maps?q=${encodeURIComponent(links[0].query)}&z=12&output=embed`
    : "";

  const toggle = (key: CentreKey) =>
    setSelected((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <section
      aria-label="Find a blood bank, hospital or transfusion centre near you"
      className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_60px_-36px_rgba(23,43,77,0.4)]"
    >
      <div className="h-1.5 w-full bg-gradient-to-r from-[#D7193F] via-rose-400 to-[#172B4D]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-rose-100/60 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-20 h-56 w-56 rounded-full bg-sky-100/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative grid gap-7 p-5 sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:p-8">
        {/* Controls */}
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700">
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            Centre locator
          </p>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Find a donation centre near you
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
            Pick your district and the kind of centre you need. Each shortcut opens a live Google Maps
            search around that district so you always see the most current places.
          </p>

          <div className="mt-5">
            <label
              htmlFor="centre-district"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Your district
            </label>
            <div className="relative max-w-xs">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-600"
                aria-hidden="true"
              />
              <select
                id="centre-district"
                value={district}
                onChange={(event) => setDistrict(event.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm font-semibold text-slate-900 shadow-sm transition focus:border-rose-500 focus:outline-none focus:ring-4 focus:ring-rose-500/10"
              >
                {DISTRICTS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <span
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              >
                ▾
              </span>
            </div>
          </div>

          <fieldset className="mt-4">
            <legend className="text-xs font-semibold text-slate-700">
              Centre types{" "}
              <span className="font-normal text-slate-400">choose one or more</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {CENTRES.map((centre) => {
                const active = selected[centre.key];
                const Icon = centre.icon;
                return (
                  <button
                    key={centre.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggle(centre.key)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      active
                        ? "border-rose-300 bg-rose-50 text-rose-800 shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:text-slate-900"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {centre.shortLabel}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <p className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            HEMORELAY does not store or verify centre phone numbers. Always call ahead to confirm
            blood-group stock, visiting hours, and whether a replacement donor is required.
          </p>
        </div>

        {/* Results */}
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Around {district}
            </p>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Opens Google Maps
            </span>
          </div>

          {links.length === 0 ? (
            <div className="mt-3 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-10 text-center">
              <MapPin className="h-6 w-6 text-slate-400" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-slate-700">Pick at least one centre type</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Select a chip on the left to see live map shortcuts.
              </p>
            </div>
          ) : (
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.key}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1",
                            link.iconWrap
                          )}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <ExternalLink
                          className="h-3.5 w-3.5 text-slate-300 transition group-hover:text-rose-600"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-2.5 text-sm font-bold text-slate-900">
                        {link.label} near {district}
                      </span>
                      <span className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                        {link.description}
                      </span>
                      <span
                        className={cn(
                          "mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold",
                          link.accent
                        )}
                      >
                        Open map search
                        <span className="transition-transform group-hover:translate-x-0.5" aria-hidden="true">
                          →
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          {links.length > 0 && mapEmbedSrc && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Map preview · {links[0].shortLabel} around {district}
                </p>
                <span className="hidden text-[10px] font-semibold text-slate-400 sm:inline">
                  Live Google Maps embed
                </span>
              </div>
              <iframe
                key={mapEmbedSrc}
                title={`Map preview of ${links[0].shortLabel} around ${district}`}
                src={mapEmbedSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-60 w-full border-0 sm:h-64"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
