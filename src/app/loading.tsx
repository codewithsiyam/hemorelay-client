export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="flex min-h-[60vh] items-center justify-center bg-slate-50"
    >
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-rose-700 border-t-transparent" />
    </div>
  );
}
