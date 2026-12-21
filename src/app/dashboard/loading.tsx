import { Skeleton } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard" role="status">
      <div className="rounded-3xl border border-rose-200/70 bg-gradient-to-br from-rose-700 via-rose-800 to-[#43060f] p-6 sm:p-8">
        <Skeleton className="h-5 w-36 rounded-full bg-white/20" />
        <Skeleton className="mt-4 h-8 w-72 max-w-full bg-white/20" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full bg-white/15" />
        <div className="mt-5 flex gap-2">
          <Skeleton className="h-7 w-20 rounded-full bg-white/15" />
          <Skeleton className="h-7 w-32 rounded-full bg-white/15" />
          <Skeleton className="h-7 w-24 rounded-full bg-white/15" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-9 w-9 rounded-xl" />
            </div>
            <Skeleton className="mt-4 h-8 w-20" />
            <Skeleton className="mt-2 h-3 w-32" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="mt-2 h-3 w-72 max-w-full" />
        <Skeleton className="mt-6 h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}
