"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bookmark,
  BookmarkPlus,
  CheckCircle2,
  Clock,
  Crosshair,
  Droplet,
  FileDown,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  BLOOD_GROUPS,
  DISTRICTS,
  UPAZILAS_BY_DISTRICT,
  findNearestDistrict,
} from "@/data/bangladesh";
import { apiFetch } from "@/lib/api/client";
import { EmptyState, ErrorState } from "@/components/ui/AsyncState";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { PaginationMeta, PublicDonorResult } from "@/types";
import { toast } from "sonner";

interface SearchFilters {
  bloodGroup: string;
  district: string;
  upazila: string;
  includeCompatible: boolean;
  availableNow: boolean;
}

interface SearchResponse {
  items: PublicDonorResult[];
  total: number;
  pagination?: PaginationMeta;
}

const PAGE_SIZE = 12;
const SAVED_SEARCHES_KEY = "hemorelay_saved_donor_searches_v1";
const MAX_SAVED_SEARCHES = 6;

interface SavedSearch {
  id: string;
  label: string;
  filters: SearchFilters;
  savedAt: string;
}

const INITIAL_FILTERS: SearchFilters = {
  bloodGroup: "",
  district: "",
  upazila: "",
  includeCompatible: true,
  availableNow: false,
};

function buildParams(filters: SearchFilters, page: number): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.bloodGroup) params.set("bloodGroup", filters.bloodGroup);
  if (filters.district) params.set("district", filters.district);
  if (filters.upazila) params.set("upazila", filters.upazila);
  if (filters.includeCompatible) params.set("includeCompatible", "true");
  if (filters.availableNow) params.set("availableNow", "true");
  params.set("page", String(page));
  params.set("limit", String(PAGE_SIZE));
  return params;
}

function hasSearchCriteria(filters: SearchFilters): boolean {
  return Boolean(filters.bloodGroup || filters.district || filters.upazila);
}

/** URL -> validated search filters (shared/bookmarked links reproduce results). */
function parseFilters(params: URLSearchParams): { filters: SearchFilters; page: number } {
  const rawBg = params.get("bloodGroup") ?? "";
  const rawDistrict = params.get("district") ?? "";
  const rawUpazila = params.get("upazila") ?? "";
  const bloodGroup = (BLOOD_GROUPS as readonly string[]).includes(rawBg) ? rawBg : "";
  const district = (DISTRICTS as readonly string[]).includes(rawDistrict) ? rawDistrict : "";
  const upazila =
    district && rawUpazila && (UPAZILAS_BY_DISTRICT[district] || []).includes(rawUpazila)
      ? rawUpazila
      : "";
  const rawPage = Number(params.get("page") || "1");
  const page = Number.isInteger(rawPage) && rawPage > 1 ? rawPage : 1;
  return {
    filters: {
      bloodGroup,
      district,
      upazila,
      includeCompatible: params.get("includeCompatible") === "true",
      availableNow: params.get("availableNow") === "true",
    },
    page,
  };
}

/** Search filters -> canonical URL query string. */
function buildQueryString(filters: SearchFilters, page: number): string {
  const params = new URLSearchParams();
  if (filters.bloodGroup) params.set("bloodGroup", filters.bloodGroup);
  if (filters.district) params.set("district", filters.district);
  if (filters.upazila) params.set("upazila", filters.upazila);
  params.set("includeCompatible", filters.includeCompatible ? "true" : "false");
  if (filters.availableNow) params.set("availableNow", "true");
  if (page > 1) params.set("page", String(page));
  return params.toString();
}

function describeFilters(filters: SearchFilters): string {
  const parts: string[] = [];
  if (filters.bloodGroup) {
    parts.push(
      filters.includeCompatible
        ? `${filters.bloodGroup} (+ compatible groups)`
        : `Blood group ${filters.bloodGroup}`
    );
  }
  if (filters.upazila) parts.push(filters.upazila);
  if (filters.district) parts.push(filters.district);
  if (filters.availableNow) parts.push("Available now only");
  return parts.join(" · ") || "All active donors";
}

function SearchDonorsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const lastQueryRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);

  const [filters, setFilters] = useState<SearchFilters>(INITIAL_FILTERS);
  const [searched, setSearched] = useState(false);
  const [submittedFilters, setSubmittedFilters] = useState<SearchFilters>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<PublicDonorResult[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  // Set on the client after a search runs so SSR and hydration render the same markup
  // for the print-only export timestamp.
  const [exportedAt, setExportedAt] = useState("");

  const upazilas = filters.district ? UPAZILAS_BY_DISTRICT[filters.district] || [] : [];

  // Load previously saved filters from this browser only (no personal data stored).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(SAVED_SEARCHES_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return;
        const valid = parsed.filter((entry): entry is SavedSearch => {
          if (!entry || typeof entry !== "object") return false;
          const item = entry as Partial<SavedSearch>;
          return Boolean(
            item.id &&
              typeof item.label === "string" &&
              item.filters &&
              typeof item.filters === "object"
          );
        });
        setSavedSearches(valid.slice(0, MAX_SAVED_SEARCHES));
      } catch {
        // Ignore corrupted or unavailable local storage
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const persistSavedSearches = (next: SavedSearch[]) => {
    setSavedSearches(next);
    try {
      if (next.length === 0) {
        window.localStorage.removeItem(SAVED_SEARCHES_KEY);
      } else {
        window.localStorage.setItem(SAVED_SEARCHES_KEY, JSON.stringify(next));
      }
    } catch {
      toast.error("Could not save to this browser's storage.");
    }
  };

  const handleSaveSearch = () => {
    if (!hasSearchCriteria(filters)) {
      toast.error("Choose a blood group, district, or upazila before saving this search.");
      return;
    }
    const snapshot: SearchFilters = { ...filters };
    const label = describeFilters(snapshot);
    const key = JSON.stringify(snapshot);
    const existing = savedSearches.find((item) => JSON.stringify(item.filters) === key);
    if (existing) {
      toast.info("This search is already saved.");
      return;
    }
    const entry: SavedSearch = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      label,
      filters: snapshot,
      savedAt: new Date().toISOString(),
    };
    const next = [entry, ...savedSearches].slice(0, MAX_SAVED_SEARCHES);
    persistSavedSearches(next);
    toast.success("Search saved in this browser");
  };

  const handleApplySavedSearch = (saved: SavedSearch) => {
    const snapshot: SearchFilters = { ...INITIAL_FILTERS, ...saved.filters };
    setFilters(snapshot);
    const nextQuery = buildQueryString(snapshot, 1);
    if (nextQuery === queryString) {
      setSearched(true);
      setSubmittedFilters(snapshot);
      setPage(1);
      void runSearch(snapshot, 1);
    } else {
      router.replace(`${pathname}?${nextQuery}`, { scroll: false });
    }
  };

  const handleDeleteSavedSearch = (id: string) => {
    persistSavedSearches(savedSearches.filter((item) => item.id !== id));
  };

  const runSearch = useCallback(async (activeFilters: SearchFilters, targetPage: number) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<SearchResponse>(
        `/api/donors/search?${buildParams(activeFilters, targetPage).toString()}`
      );
      if (requestId !== requestIdRef.current) return;
      setResults(data.items ?? []);
      setTotal(data.total ?? data.items?.length ?? 0);
      const pages =
        data.pagination?.totalPages ?? Math.max(1, Math.ceil((data.total ?? 0) / PAGE_SIZE));
      setTotalPages(Math.max(1, pages));
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setResults([]);
      setTotal(0);
      setTotalPages(1);
      setError(err instanceof Error ? err.message : "Failed to search donors. Please try again.");
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  // URL is the source of truth: loading or sharing a link with query params
  // reproduces the search immediately; a bare /search-donors shows no results.
  useEffect(() => {
    if (lastQueryRef.current === queryString) return;
    lastQueryRef.current = queryString;
    const parsed = parseFilters(new URLSearchParams(queryString));
    const timer = window.setTimeout(() => {
      setFilters(parsed.filters);
      setPage(parsed.page);
      if (hasSearchCriteria(parsed.filters)) {
        setSearched(true);
        setSubmittedFilters(parsed.filters);
        setExportedAt(new Date().toLocaleString());
        void runSearch(parsed.filters, parsed.page);
      } else {
        requestIdRef.current += 1;
        setSearched(false);
        setSubmittedFilters(INITIAL_FILTERS);
        setExportedAt("");
        setResults([]);
        setTotal(0);
        setTotalPages(1);
        setError("");
        setLoading(false);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [queryString, runSearch]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const active: SearchFilters = {
      bloodGroup: filters.bloodGroup,
      district: filters.district,
      upazila: filters.upazila,
      includeCompatible: filters.includeCompatible,
      availableNow: filters.availableNow,
    };
    if (!active.bloodGroup && !active.district && !active.upazila) {
      toast.error("Choose a blood group, district, or upazila to search.");
      return;
    }
    setExportedAt(new Date().toLocaleString());
    const nextQuery = buildQueryString(active, 1);
    if (nextQuery === queryString) {
      setSearched(true);
      setSubmittedFilters(active);
      setPage(1);
      await runSearch(active, 1);
    } else {
      router.replace(`${pathname}?${nextQuery}`, { scroll: false });
    }
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage === page) return;
    const nextQuery = buildQueryString(submittedFilters, nextPage);
    setPage(nextPage);
    if (nextQuery === queryString) {
      void runSearch(submittedFilters, nextPage);
    } else {
      router.replace(`${pathname}?${nextQuery}`, { scroll: false });
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setError("");
    if (queryString) {
      router.replace(pathname, { scroll: false });
      return;
    }
    requestIdRef.current += 1;
    setSubmittedFilters(INITIAL_FILTERS);
    setSearched(false);
    setResults([]);
    setTotal(0);
    setTotalPages(1);
    setLoading(false);
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast.error("Geolocation is not supported by this browser. Select your district manually.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = findNearestDistrict(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
        if (nearest.distanceKm > 250) {
          toast.error(
            "Your current location appears to be outside Bangladesh. Please select a district manually."
          );
          return;
        }
        setFilters((prev) => ({
          ...prev,
          district: nearest.district,
          upazila: "",
        }));
        toast.success(
          `Nearest district detected: ${nearest.district}. Choose an upazila if you want to narrow further.`
        );
      },
      () => {
        setLocating(false);
        toast.error("Location permission was denied or unavailable. Select your district manually.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleExportPdf = () => {
    window.print();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition focus:border-rose-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="max-w-2xl no-print">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">Find a donor</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Search Blood Donors
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Filter active, available donors across all 64 districts and 495 upazilas of Bangladesh.
          Results appear only after you submit the search form — nothing is listed by default.
        </p>
      </div>

      {/* Printable header */}
      <div className="print-only mb-6 border-b border-slate-300 pb-4">
        <h1 className="text-xl font-extrabold text-slate-900">HEMORELAY — Donor Search Results</h1>
        <p className="mt-1 text-xs text-slate-600">
          Filters: {describeFilters(submittedFilters)} · {total} matching donor{total === 1 ? "" : "s"}
        </p>
        <p className="text-xs text-slate-600">
          {exportedAt ? `Exported ${exportedAt} — ` : "Exported — "}for coordination only; do not
          share donor details publicly.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="no-print mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="search-blood" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Blood Group
            </label>
            <select
              id="search-blood"
              value={filters.bloodGroup}
              onChange={(e) => setFilters((prev) => ({ ...prev, bloodGroup: e.target.value }))}
              className={inputClass}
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
            <label htmlFor="search-district" className="mb-1.5 block text-xs font-semibold text-slate-700">
              District
            </label>
            <select
              id="search-district"
              value={filters.district}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  district: e.target.value,
                  upazila: "",
                }))
              }
              className={inputClass}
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
            <label htmlFor="search-upazila" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Upazila
            </label>
            <select
              id="search-upazila"
              value={filters.upazila}
              disabled={!filters.district}
              onChange={(e) => setFilters((prev) => ({ ...prev, upazila: e.target.value }))}
              className={inputClass}
            >
              <option value="">{filters.district ? "Any Upazila" : "Select a district first"}</option>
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {loading ? "Searching…" : "Search Donors"}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={filters.includeCompatible}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, includeCompatible: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 accent-rose-700"
              />
              Include compatible blood groups
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={filters.availableNow}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, availableNow: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 accent-rose-700"
              />
              Available now (no 120-day waiting period)
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveSearch}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
            >
              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Save Search
            </button>
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locating}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <Crosshair className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
              {locating ? "Locating…" : "Use My Location"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
      </form>

      {savedSearches.length > 0 && (
        <section
          aria-label="Saved searches"
          className="no-print mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
              <Bookmark className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
              Saved Searches ({savedSearches.length}/{MAX_SAVED_SEARCHES})
            </h2>
            <p className="text-[11px] text-slate-500">
              Stored only in this browser. Re-run a saved filter set with one click.
            </p>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {savedSearches.map((saved) => (
              <li
                key={saved.id}
                className="inline-flex max-w-full items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
              >
                <button
                  type="button"
                  onClick={() => handleApplySavedSearch(saved)}
                  className="min-w-0 truncate px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-rose-800"
                  title={`Run saved search: ${saved.label}`}
                >
                  {saved.label}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSavedSearch(saved.id)}
                  aria-label={`Remove saved search: ${saved.label}`}
                  className="border-l border-slate-200 px-2 py-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!searched ? (
        <div className="no-print mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Verified active donors only",
              desc: "Blocked accounts and donors who opted out of search are never displayed.",
            },
            {
              icon: Droplet,
              title: "Compatibility-aware matching",
              desc: "See exact blood-group matches first, then medically compatible donors when enabled.",
            },
            {
              icon: Clock,
              title: "120-day recovery status",
              desc: "Each result shows whether the donor has completed the standard waiting period.",
            },
          ].map((tip) => (
            <div
              key={tip.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <tip.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-sm font-bold text-slate-900">{tip.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{tip.desc}</p>
            </div>
          ))}
        </div>
      ) : (
        <section className="mt-10" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-4 no-print">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {loading ? "Searching donors…" : `Matching Donors (${total})`}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{describeFilters(submittedFilters)}</p>
            </div>
            {!loading && results.length > 0 && (
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                Export Results as PDF
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-5 w-12 rounded-full" />
                    </div>
                    <Skeleton className="h-3 w-36" />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <Skeleton className="h-4 w-32 rounded-full" />
                      <Skeleton className="h-4 w-20 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="mt-6">
              <ErrorState
                message={error}
                onRetry={() => void runSearch(submittedFilters, page)}
              />
            </div>
          ) : results.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={<Search className="h-8 w-8" />}
                title="No matching active donors found"
                description="Try removing the upazila filter, widening the district, or enabling compatible blood groups."
              />
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((donor) => (
                  <article
                    key={donor.id}
                    className="print-area flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-rose-200 hover:shadow-md"
                  >
                    {donor.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={donor.avatar}
                        alt={`${donor.name} profile photo`}
                        className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover"
                      />
                    ) : (
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-100 text-sm font-bold text-rose-800"
                        aria-hidden="true"
                      >
                        {donor.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-sm font-bold text-slate-900">{donor.name}</h3>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                          <Droplet className="h-3 w-3 fill-current" aria-hidden="true" />
                          {donor.bloodGroup}
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate">
                          {donor.upazila}, {donor.district}
                        </span>
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {donor.waitingStatus === "in_cooldown" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            In 120-day waiting period
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Waiting period completed
                          </span>
                        )}
                        {donor.matchType && (
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                              donor.matchType === "exact"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-sky-50 text-sky-700"
                            )}
                          >
                            {donor.matchType === "exact" ? "Exact match" : "Compatible match"}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="no-print mt-8">
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    total={total}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}

/** Route entry with a Suspense boundary for the useSearchParams URL sync. */
export default function SearchDonorsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14" aria-hidden="true">
          <div className="max-w-2xl space-y-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-72 max-w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <SearchDonorsContent />
    </Suspense>
  );
}
