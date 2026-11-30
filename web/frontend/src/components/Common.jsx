// src/components/Common.jsx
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

export function KPI({ label, value, hint }) {
  return (
    <div className={`${CARD_BASE} p-5`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{value}</p>
      {hint && <p className={`${TEXT_MUTED} mt-1`}>{hint}</p>}
    </div>
  );
}
