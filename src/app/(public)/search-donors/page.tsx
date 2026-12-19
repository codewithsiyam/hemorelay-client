"use client";

import React, { useState } from "react";
import { Droplet, FileDown, LocateFixed, MapPin, Search } from "lucide-react";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { apiFetch } from "@/lib/api/client";
import type { PublicDonorResult } from "@/types";
import { toast } from "sonner";

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [includeCompatible, setIncludeCompatible] = useState(true);
  const [availableNow, setAvailableNow] = useState(false);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PublicDonorResult[]>([]);

  const upazilas = district ? UPAZILAS_BY_DISTRICT[district] || [] : [];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bloodGroup && !district && !upazila) {
      toast.error("Please select at least one search filter");
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.set("bloodGroup", bloodGroup);
      if (district) params.set("district", district);
      if (upazila) params.set("upazila", upazila);
      if (includeCompatible) params.set("includeCompatible", "true");
      if (availableNow) params.set("availableNow", "true");
      const data = await apiFetch<{ items: PublicDonorResult[]; total: number }>(
        `/api/donors/search?${params.toString()}`
      );
      setResults(data.items);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to search donors");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPdf = () => {
    window.print();
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        toast.success(
          `Location detected (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(
            2
          )}). Select your District & Upazila below to search.`
        );
      },
      () => {
        toast.error("Unable to access location. Please select District & Upazila manually.");
      }
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Search Blood Donors</h1>
        <p className="mt-1 text-sm text-slate-600">
          Filter active, available donors across Bangladesh by blood group, district, and upazila.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-4"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group</label>
          <select
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
          >
            <option value="">Any Blood Group</option>
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">District</label>
          <select
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setUpazila("");
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
          >
            <option value="">Any District</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Upazila</label>
          <select
            value={upazila}
            disabled={!district}
            onChange={(e) => setUpazila(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50 focus:border-rose-600 focus:outline-none"
          >
            <option value="">Any Upazila</option>
            {upazilas.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
          >
            <Search className="h-4 w-4" />
            {loading ? "Searching..." : "Search Donors"}
          </button>
        </div>

        <div className="sm:col-span-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={includeCompatible}
                onChange={(e) => setIncludeCompatible(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-rose-700"
              />
              Include medically compatible donor blood groups (e.g., O- universal donors)
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={availableNow}
                onChange={(e) => setAvailableNow(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-rose-700"
              />
              Available Now (120-day waiting period completed)
            </label>
          </div>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <LocateFixed className="h-3.5 w-3.5 text-[#D71920]" />
            Use My Current Location
          </button>
        </div>
      </form>

      {/* Results are NOT shown by default until Search is clicked */}
      {searched && (
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900">
              Matching Donors ({results.length})
            </h2>
            {results.length > 0 && (
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 print:hidden"
              >
                <FileDown className="h-4 w-4" />
                Export Results as PDF
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-36 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-slate-800">No matching active donors found</p>
              <p className="mt-1 text-xs text-slate-500">
                Try broadening your upazila or district filter.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((donor) => (
                <div
                  key={donor.id}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  {donor.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={donor.avatar}
                      alt={donor.name}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-100 text-sm font-bold text-rose-800">
                      {donor.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-sm font-bold text-slate-900">{donor.name}</h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                        <Droplet className="h-3 w-3 fill-current" />
                        {donor.bloodGroup}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {donor.upazila}, {donor.district}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-medium text-emerald-700">
                        {donor.waitingStatus === "in_cooldown"
                          ? "In 120-Day Waiting Period"
                          : "Waiting Period Completed"}
                      </span>
                      {donor.matchType && (
                        <span
                          className={
                            donor.matchType === "exact"
                              ? "rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700"
                              : "rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700"
                          }
                        >
                          {donor.matchType === "exact" ? "Exact Match" : "Compatible Match"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
