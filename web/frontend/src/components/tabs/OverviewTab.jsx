import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GraduationCap, Boxes, Gauge } from "lucide-react";

import useDashboardData from "../../hooks/useDashboardData";
import { CARD_BASE, TEXT_SUBTITLE, TEXT_MUTED } from "../../utils/style";
import { COLORS, fmtNum } from "../../lib/format";
import { LoadingBox, ErrorBox, KPI } from "../Common";

export default function OverviewTab() {
  const { data, error } = useDashboardData();
  if (error) return <ErrorBox error={error} />;
  if (!data) return <LoadingBox />;

  const { summary } = data;

  // pca_explained là cumulative → PC1 = e[0], PC2 = e[1] - e[0]
  const pc1 = summary.pca_explained[0] * 100;
  const pc2 = (summary.pca_explained[1] - summary.pca_explained[0]) * 100;

  const selectedK = summary.n_clusters;
  const selectedRow = summary.k_selection.find((r) => r.k === selectedK) ?? {};

  return (
    <div className="space-y-6">
      {/* ─── KPI ───────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KPI label="Tổng số khóa học" value={fmtNum(summary.n_courses)} icon={GraduationCap} accent={COLORS[0]} />
        <KPI label="Số cụm (KMeans)" value={fmtNum(summary.n_clusters)} icon={Boxes} accent={COLORS[1]} />
        <KPI
          label="Silhouette"
          value={fmtNum(summary.silhouette, 4)}
          hint="Càng cao càng tách biệt"
          icon={Gauge}
          accent={COLORS[2]}
        />
      </div>

      {/* ─── PCA ───────────────────────────────── */}
      <section className={`${CARD_BASE} p-4 sm:p-6`}>
        <h2 className={TEXT_SUBTITLE}>PCA 2D — Phân bố cụm</h2>
        <p className={`${TEXT_MUTED} mt-1`}>
          Giải thích phương sai: PC1 {fmtNum(pc1, 1)}% · PC2 {fmtNum(pc2, 1)}%
        </p>

        <div className="mt-4 flex justify-center">
          <div className="w-full max-w-lg overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-800">
            <img src="/data/pca.png" alt="PCA scatter của các cụm" className="h-auto w-full dark:brightness-95" />
          </div>
        </div>
      </section>

      {/* ─── So sánh K (biểu đồ) ───────────────── */}
      <section className={`${CARD_BASE} p-4 sm:p-6`}>
        <h2 className={TEXT_SUBTITLE}>So sánh K</h2>
        <p className={`${TEXT_MUTED} mt-1`}>
          Cột = Silhouette (cao tốt) · Đường = Davies–Bouldin (thấp tốt). Đường nét đứt đánh dấu K đang chọn.
        </p>

        {/* Vùng chart — color kế thừa từ text-slate-* để hợp cả 2 theme */}
        <div className="mt-4 h-72 w-full text-slate-500 dark:text-slate-400">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={summary.k_selection} margin={{ top: 8, right: 8, bottom: 4, left: -8 }}>
              <CartesianGrid
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis dataKey="k" tick={{ fill: "currentColor", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                yAxisId="left"
                domain={[0, 0.5]}
                tick={{ fill: "currentColor", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 1.5]}
                tick={{ fill: "currentColor", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<KTooltip />} cursor={{ fill: "currentColor", fillOpacity: 0.06 }} />
              <ReferenceLine yAxisId="left" x={selectedK} stroke="#6366f1" strokeDasharray="4 4" strokeOpacity={0.7} />
              <Bar
                yAxisId="left"
                dataKey="silhouette"
                name="Silhouette"
                fill="#6366f1"
                radius={[4, 4, 0, 0]}
                maxBarSize={42}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="davies_bouldin"
                name="Davies–Bouldin"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ r: 3, fill: "#f59e0b", strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" /> Silhouette
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Davies–Bouldin
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <span className="h-3 w-px bg-indigo-500" /> K đang chọn = {selectedK}
          </span>
        </div>

        {/* Số liệu cụ thể của K đang chọn */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MiniStat label="Silhouette" value={fmtNum(selectedRow.silhouette, 4)} />
          <MiniStat label="Davies–Bouldin" value={fmtNum(selectedRow.davies_bouldin, 4)} />
          <MiniStat label="Inertia" value={fmtNum(selectedRow.inertia, 2)} />
          <MiniStat label="Min cluster" value={fmtNum(selectedRow.min_cluster_size)} />
        </div>
      </section>
    </div>
  );
}

/* ─── Sub-components ─────────────────────────── */

function MiniStat({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70 dark:bg-slate-800/60 dark:ring-slate-800">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">{value}</p>
    </div>
  );
}

function KTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl bg-white px-3 py-2 text-xs shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
      <p className="font-semibold text-slate-900 dark:text-slate-100">K = {row.k}</p>
      <dl className="mt-1 space-y-0.5">
        <Row label="Silhouette" value={fmtNum(row.silhouette, 4)} color="text-indigo-600 dark:text-indigo-400" />
        <Row label="Davies–Bouldin" value={fmtNum(row.davies_bouldin, 4)} color="text-amber-600 dark:text-amber-400" />
        <Row label="Inertia" value={fmtNum(row.inertia, 2)} />
        <Row label="Min size" value={fmtNum(row.min_cluster_size)} />
      </dl>
    </div>
  );
}

function Row({ label, value, color = "text-slate-700 dark:text-slate-200" }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className={`font-medium ${color}`}>{value}</dd>
    </div>
  );
}
