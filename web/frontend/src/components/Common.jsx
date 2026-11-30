import { CARD_BASE, TEXT_SUBTITLE, TEXT_MUTED } from "../utils/style";

export function LoadingBox({ label = "Đang tải dữ liệu…" }) {
  return (
    <div className={`${CARD_BASE} p-12 text-center`}>
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400" />
      <p className={`${TEXT_MUTED} mt-3`}>{label}</p>
    </div>
  );
}

export function ErrorBox({ error }) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/60 dark:bg-rose-950/40">
      <p className={`${TEXT_SUBTITLE} text-rose-700 dark:text-rose-300`}>Đã xảy ra lỗi</p>
      <p className={`${TEXT_MUTED} mt-1`}>{String(error?.message || error)}</p>
    </div>
  );
}

/** Mảnh xương động cho trạng thái loading */
export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/70 dark:bg-slate-800 ${className}`} />;
}

/** Skeleton cho bảng course */
export function TableSkeleton({ rows = 8, cols = 9 }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800/60">
          <tr>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} className="px-3 py-3">
                <Skeleton className="h-3 w-full" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r} className="border-t border-slate-100 dark:border-slate-800">
              {Array.from({ length: cols }).map((_, c) => (
                <td key={c} className="px-3 py-2.5">
                  <Skeleton className={`h-3 ${c === 0 ? "w-40" : "w-12"}`} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function KPI({ label, value, hint, icon: Icon, accent }) {
  return (
    <div className={`${CARD_BASE} relative overflow-hidden p-5`}>
      {accent && <div className="absolute inset-x-0 top-0 h-0.5" style={{ backgroundColor: accent }} />}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 truncate text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{value}</p>
          {hint && <p className={`${TEXT_MUTED} mt-1`}>{hint}</p>}
        </div>
        {Icon && (
          <div
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
            style={accent ? { backgroundColor: `${accent}15`, color: accent } : undefined}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
