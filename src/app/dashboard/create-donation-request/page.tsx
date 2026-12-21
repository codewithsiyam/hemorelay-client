"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Droplet,
  Hospital,
  Info,
  Lock,
  MapPin,
  Send,
  User,
} from "lucide-react";
import { BLOOD_GROUPS, DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/data/bangladesh";
import { useAuth } from "@/features/auth/AuthProvider";
import { apiFetch } from "@/lib/api/client";
import { cn, URGENCY_META } from "@/lib/utils";
import type { RequestUrgency } from "@/types";
import { toast } from "sonner";

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-rose-600 focus:outline-none";

const DRAFT_KEY = "hemorelay_create_request_draft_v1";

const STEPS = [
  { n: 1, title: "Patient & Blood", hint: "Who needs blood and which group" },
  { n: 2, title: "Hospital & Location", hint: "Where the donation will happen" },
  { n: 3, title: "Schedule & Message", hint: "When and why — then review" },
] as const;

export default function CreateDonationRequestPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [draftReady, setDraftReady] = useState(false);
  const [savedAt, setSavedAt] = useState<string>("");

  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("Dhaka");
  const [recipientUpazila, setRecipientUpazila] = useState(
    UPAZILAS_BY_DISTRICT["Dhaka"]?.[0] || "Savar"
  );
  const [hospitalName, setHospitalName] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [urgency, setUrgency] = useState<RequestUrgency>("normal");
  const [unitsNeeded, setUnitsNeeded] = useState(1);
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("10:00");
  const [requestMessage, setRequestMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Restore any saved draft from this browser (only the form fields are stored).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(DRAFT_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as Record<string, unknown>;
          const text = (key: string) => (typeof saved[key] === "string" ? (saved[key] as string) : "");
          const savedDistrict = text("recipientDistrict");
          const district = (DISTRICTS as readonly string[]).includes(savedDistrict)
            ? savedDistrict
            : "Dhaka";
          const savedUpazila = text("recipientUpazila");
          const upazilaList = UPAZILAS_BY_DISTRICT[district] || [];
          const upazila = upazilaList.includes(savedUpazila)
            ? savedUpazila
            : upazilaList[0] || "";
          const savedGroup = text("bloodGroup");
          const savedTime = text("donationTime");

          setRecipientName(text("recipientName"));
          setRecipientDistrict(district);
          setRecipientUpazila(upazila);
          setHospitalName(text("hospitalName"));
          setAddressLine(text("addressLine"));
          setBloodGroup(
            (BLOOD_GROUPS as readonly string[]).includes(savedGroup) ? savedGroup : "O+"
          );
          const savedUrgency = text("urgency");
          setUrgency(
            savedUrgency === "urgent" || savedUrgency === "critical" ? savedUrgency : "normal"
          );
          const savedUnits = Number(saved.unitsNeeded);
          setUnitsNeeded(
            Number.isFinite(savedUnits) && savedUnits >= 1 && savedUnits <= 10
              ? Math.round(savedUnits)
              : 1
          );
          if (/^\d{4}-\d{2}-\d{2}$/.test(text("donationDate"))) {
            setDonationDate(text("donationDate"));
          }
          if (/^\d{2}:\d{2}$/.test(savedTime)) setDonationTime(savedTime);
          setRequestMessage(text("requestMessage"));
          if (Object.values(saved).some((value) => typeof value === "string" && value.trim())) {
            setSavedAt("Draft restored");
          }
        }
      } catch {
        // Ignore corrupted or unavailable draft storage
      }
      setDraftReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Autosave the draft (debounced) so an accidental refresh does not lose details.
  useEffect(() => {
    if (!draftReady) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            recipientName,
            recipientDistrict,
            recipientUpazila,
            hospitalName,
            addressLine,
            bloodGroup,
            urgency,
            unitsNeeded,
            donationDate,
            donationTime,
            requestMessage,
          })
        );
        setSavedAt(
          `Draft saved ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
        );
      } catch {
        // Storage may be full or disabled; submitting still works
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    draftReady,
    recipientName,
    recipientDistrict,
    recipientUpazila,
    hospitalName,
    addressLine,
    bloodGroup,
    urgency,
    unitsNeeded,
    donationDate,
    donationTime,
    requestMessage,
  ]);

  if (!user) return null;
  const upazilas = UPAZILAS_BY_DISTRICT[recipientDistrict] || [];
  const todayDhaka = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  const isBlocked = user.status !== "active";

  const validateStep = (target: number): boolean => {
    if (target === 1) {
      if (recipientName.trim().length < 2) {
        toast.error("Enter the recipient's full name (at least 2 characters).");
        return false;
      }
      if (!(BLOOD_GROUPS as readonly string[]).includes(bloodGroup)) {
        toast.error("Choose a valid blood group.");
        return false;
      }
      return true;
    }
    if (target === 2) {
      if (!recipientDistrict || !recipientUpazila) {
        toast.error("Choose the recipient's district and upazila.");
        return false;
      }
      if (hospitalName.trim().length < 2) {
        toast.error("Enter the hospital name (at least 2 characters).");
        return false;
      }
      if (addressLine.trim().length < 3) {
        toast.error("Enter the full hospital address (at least 3 characters).");
        return false;
      }
      return true;
    }
    if (!donationDate) {
      toast.error("Choose a donation date.");
      return false;
    }
    if (donationDate < todayDhaka) {
      toast.error("Donation date cannot be in the past.");
      return false;
    }
    if (!donationTime) {
      toast.error("Choose a donation time.");
      return false;
    }
    if (requestMessage.trim().length < 5) {
      toast.error("Write a short request message (at least 5 characters).");
      return false;
    }
    return true;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    setStep((current) => Math.min(3, current + 1));
  };

  const goBack = () => setStep((current) => Math.max(1, current - 1));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      goNext();
      return;
    }
    if (isBlocked) {
      toast.error("Blocked accounts cannot create donation requests.");
      return;
    }
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;
    setSubmitting(true);
    try {
      await apiFetch("/api/donation-requests", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({
          recipientName,
          recipientDistrict,
          recipientUpazila,
          hospitalName,
          addressLine,
          bloodGroup,
          urgency,
          unitsNeeded,
          donationDate,
          donationTime,
          requestMessage,
        }),
      });
      setDraftReady(false);
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore storage errors after a successful submit
      }
      toast.success("Blood donation request created with pending status!");
      router.push("/dashboard/my-donation-requests");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        href="/dashboard/my-donation-requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-rose-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to My Donation Requests
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
            <Droplet className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            New request
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Create Blood Donation Request
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Three quick steps. Every new request starts in{" "}
            <strong className="text-amber-700">pending</strong> status automatically and appears in
            the public request list.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          Status: Pending
        </span>
      </div>

      {isBlocked && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800"
        >
          Your account is currently blocked. Blocked accounts cannot submit new donation requests.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {/* 3-step stepper */}
          <ol className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="Create request steps">
            {STEPS.map((item) => {
              const state = step === item.n ? "current" : step > item.n ? "done" : "upcoming";
              return (
                <li
                  key={item.n}
                  aria-current={state === "current" ? "step" : undefined}
                  className={cn(
                    "relative rounded-2xl border px-2.5 py-3 transition-colors sm:px-4",
                    state === "current" && "border-rose-300 bg-rose-50",
                    state === "done" && "border-emerald-200 bg-emerald-50/70",
                    state === "upcoming" && "border-slate-200 bg-slate-50/70"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold",
                        state === "current" && "bg-rose-700 text-white shadow-sm",
                        state === "done" && "animate-badge-pop bg-emerald-600 text-white",
                        state === "upcoming" && "bg-white text-slate-500 ring-1 ring-slate-200"
                      )}
                    >
                      {state === "done" ? (
                        <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                      ) : (
                        item.n
                      )}
                    </span>
                    <span
                      className={cn(
                        "truncate text-[11px] font-bold sm:text-xs",
                        state === "upcoming" ? "text-slate-500" : "text-slate-900"
                      )}
                    >
                      {item.title}
                    </span>
                  </span>
                  <p className="mt-1.5 hidden text-[11px] leading-snug text-slate-500 sm:block">
                    {item.hint}
                  </p>
                </li>
              );
            })}
          </ol>

          <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-800 transition-[width] duration-300 ease-out"
              style={{ width: `${(step / STEPS.length) * 100}%` }}
            />
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
            {/* ---------------- STEP 1 ---------------- */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="requester-name"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600"
                    >
                      Requester Name
                      <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      <span className="font-normal text-slate-400">read-only</span>
                    </label>
                    <input
                      id="requester-name"
                      type="text"
                      readOnly
                      value={user.name}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="requester-email"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600"
                    >
                      Requester Email
                      <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      <span className="font-normal text-slate-400">read-only</span>
                    </label>
                    <input
                      id="requester-email"
                      type="email"
                      readOnly
                      value={user.email}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
                    />
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-slate-900">Patient &amp; Blood Details</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    The patient&apos;s name and required blood group.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="recipient-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Recipient Name
                    </label>
                    <input
                      id="recipient-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      autoFocus
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className={inputClass}
                      placeholder="Patient full name"
                    />
                  </div>
                  <div>
                    <label htmlFor="recipient-blood" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Blood Group
                    </label>
                    <select
                      id="recipient-blood"
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      className={inputClass}
                    >
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_160px]">
                  <fieldset>
                    <legend className="mb-1.5 text-xs font-semibold text-slate-700">
                      Request Priority
                    </legend>
                    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Request priority">
                      {(Object.keys(URGENCY_META) as RequestUrgency[]).map((level) => {
                        const meta = URGENCY_META[level];
                        const active = urgency === level;
                        return (
                          <button
                            key={level}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setUrgency(level)}
                            className={cn(
                              "flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-1",
                              active
                                ? "border-rose-600 bg-rose-50 text-rose-800 shadow-sm"
                                : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                            )}
                          >
                            <span className={cn("h-2 w-2 rounded-full", meta.dotClass)} aria-hidden="true" />
                            {meta.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      {URGENCY_META[urgency].description} Priority is shown on the request and helps
                      compatible donors respond faster.
                    </p>
                  </fieldset>
                  <div>
                    <label htmlFor="units-needed" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Units Needed
                    </label>
                    <select
                      id="units-needed"
                      value={unitsNeeded}
                      onChange={(e) => setUnitsNeeded(Number(e.target.value))}
                      className={inputClass}
                    >
                      {Array.from({ length: 10 }, (_, index) => index + 1).map((count) => (
                        <option key={count} value={count}>
                          {count} {count === 1 ? "unit (bag)" : "units (bags)"}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1.5 text-[11px] text-slate-500">Usually 1 bag per donation.</p>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- STEP 2 ---------------- */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Hospital &amp; Location</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Where donors should come to donate blood.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="recipient-district"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Recipient District
                    </label>
                    <select
                      id="recipient-district"
                      value={recipientDistrict}
                      onChange={(e) => {
                        setRecipientDistrict(e.target.value);
                        setRecipientUpazila(UPAZILAS_BY_DISTRICT[e.target.value]?.[0] || "");
                      }}
                      className={inputClass}
                    >
                      {DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="recipient-upazila"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Recipient Upazila
                    </label>
                    <select
                      id="recipient-upazila"
                      value={recipientUpazila}
                      onChange={(e) => setRecipientUpazila(e.target.value)}
                      className={inputClass}
                    >
                      {upazilas.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="hospital-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Hospital Name
                    </label>
                    <input
                      id="hospital-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={200}
                      autoFocus
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                      className={inputClass}
                      placeholder="e.g. Dhaka Medical College Hospital"
                    />
                  </div>
                  <div>
                    <label htmlFor="address-line" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Full Address Line
                    </label>
                    <input
                      id="address-line"
                      type="text"
                      required
                      minLength={3}
                      maxLength={300}
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      className={inputClass}
                      placeholder="e.g. Zahir Raihan Rd, Dhaka"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- STEP 3 ---------------- */}
            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Donation Schedule &amp; Message</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    When blood is needed and a short note for donors.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="donation-date" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Donation Date
                    </label>
                    <input
                      id="donation-date"
                      type="date"
                      required
                      min={todayDhaka}
                      value={donationDate}
                      onChange={(e) => setDonationDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="donation-time" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Donation Time
                    </label>
                    <input
                      id="donation-time"
                      type="time"
                      required
                      value={donationTime}
                      onChange={(e) => setDonationTime(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="request-message" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Request Message
                  </label>
                  <textarea
                    id="request-message"
                    rows={4}
                    required
                    minLength={5}
                    maxLength={1000}
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    className={inputClass}
                    placeholder="Explain why blood is needed and any ward/bed details…"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Private to signed-in users on the request details page — not shown on the public list.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    Review before submitting
                  </p>
                  <dl className="mt-3 grid gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="text-slate-500">Patient</dt>
                      <dd className="font-semibold text-slate-900">
                        {recipientName.trim() || "—"} · {bloodGroup} · {unitsNeeded} unit
                        {unitsNeeded > 1 ? "s" : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Priority</dt>
                      <dd className="font-semibold text-slate-900">{URGENCY_META[urgency].label}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Hospital</dt>
                      <dd className="font-semibold text-slate-900">{hospitalName.trim() || "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Location</dt>
                      <dd className="font-semibold text-slate-900">
                        {recipientUpazila}, {recipientDistrict}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">When</dt>
                      <dd className="font-semibold text-slate-900">
                        {donationDate || "Date not set"} · {donationTime || "Time not set"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5">
              {step === 1 ? (
                <Link
                  href="/dashboard/my-donation-requests"
                  className="press rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={goBack}
                  disabled={submitting}
                  className="press inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="press inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || isBlocked}
                  className="press inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting ? "Submitting…" : "Submit Blood Request"}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Live summary */}
        <aside
          aria-label="Live request summary"
          className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-700">
              Live Summary
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-inset ring-amber-600/20">
              <Clock className="h-3 w-3" aria-hidden="true" />
              Pending
            </span>
          </div>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-slate-500">Patient</dt>
                <dd className="break-words font-semibold text-slate-900">
                  {recipientName.trim() || "Not entered yet"}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Droplet className="mt-0.5 h-4 w-4 shrink-0 fill-current text-rose-600" aria-hidden="true" />
              <div>
                <dt className="text-slate-500">Blood group</dt>
                <dd className="font-semibold text-slate-900">{bloodGroup}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Hospital className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-slate-500">Hospital</dt>
                <dd className="break-words font-semibold text-slate-900">
                  {hospitalName.trim() || "Not entered yet"}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-slate-500">Location</dt>
                <dd className="break-words font-semibold text-slate-900">
                  {[addressLine.trim(), recipientUpazila, recipientDistrict]
                    .filter(Boolean)
                    .join(", ")}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <div>
                <dt className="text-slate-500">When</dt>
                <dd className="font-semibold text-slate-900">
                  {donationDate || "Date not set"} · {donationTime || "—"}
                </dd>
              </div>
            </div>
          </dl>
          {requestMessage.trim() && (
            <p className="mt-4 line-clamp-4 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
              {requestMessage.trim()}
            </p>
          )}
          <p
            className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-500"
            aria-live="polite"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            {savedAt || "Draft autosaves in this browser as you type."}
          </p>
        </aside>
      </div>
    </div>
  );
}
