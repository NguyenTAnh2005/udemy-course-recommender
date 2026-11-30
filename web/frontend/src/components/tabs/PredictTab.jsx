// src/components/tabs/PredictTab.jsx
import { useState } from "react";
import { AlertTriangle, RotateCcw, Sparkles } from "lucide-react";

import usePredictMeta from "../../hooks/usePredictMeta";
import {
  CARD_BASE,
  TEXT_SUBTITLE,
  TEXT_MUTED,
  TEXT_EYEBROW,
  INPUT_BASE,
  TABLE_HEAD,
  TABLE_TH,
  TABLE_ROW,
  TABLE_TD,
} from "../../utils/style";
import { COLORS, FEATURE_LABELS, FEATURE_FMT } from "../../lib/format";
import { LoadingBox, ErrorBox } from "../Common";

// Giá trị mặc định gợi ý (≈ trung vị cụm 0 — phổ biến nhất)
const DEFAULTS = {
  price_list: 399000,
  rating: 4.4,
  num_ratings: 30,
  hours: 2.5,
  lectures: 24,
  discount_pct: 50,
};

const INPUT_TYPES = {
  price_list: { step: 1000 },
  rating: { step: 0.1 },
  num_ratings: { step: 1 },
  hours: { step: 0.5 },
  lectures: { step: 1 },
  discount_pct: { step: 0.1 },
};

export default function PredictTab() {
  const { meta, error: metaErr } = usePredictMeta();
  const [form, setForm] = useState(DEFAULTS);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitErr, setSubmitErr] = useState(null);

  if (metaErr) return <ErrorBox error={metaErr} />;
  if (!meta) return <LoadingBox label="Đang tải cấu hình mô hình…" />;

  const featureLabel = (f) => FEATURE_LABELS[f] || meta.features.find((x) => x.key === f)?.label || f;
  const featureFmt = (f) => FEATURE_FMT[f] || ((v) => String(v));

  const setField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSubmitErr(null);
    try {
      const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, Number(v)]));
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`HTTP ${res.status}: ${txt.slice(0, 160)}`);
      }
      setResult(await res.json());
    } catch (err) {
      setSubmitErr(err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm(DEFAULTS);
    setResult(null);
    setSubmitErr(null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* ─── Form ──────────────────────────────── */}
      <form onSubmit={submit} className={`${CARD_BASE} p-4 sm:p-6 lg:col-span-2`}>
        <p className={TEXT_EYEBROW}>Dự đoán</p>
        <h2 className={`${TEXT_SUBTITLE} mt-1`}>Nhập thông tin khóa học</h2>
        <p className={`${TEXT_MUTED} mt-1`}>Mô hình KMeans gán khóa học vào cụm dựa trên 6 đặc trưng.</p>

        <div className="mt-5 space-y-4">
          {meta.features.map((f) => {
            const label = featureLabel(f.key);
            const fmt = featureFmt(f.key);
            const step = INPUT_TYPES[f.key]?.step ?? "any";
            return (
              <label key={f.key} className="block">
                <span className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <span>{label}</span>
                  {f.min != null && f.max != null && (
                    <span className="text-[10px] font-normal normal-case tracking-normal text-slate-400 dark:text-slate-500">
                      {fmt(f.min)} – {fmt(f.max)}
                    </span>
                  )}
                </span>
                <input
                  type="number"
                  step={step}
                  value={form[f.key] ?? ""}
                  onChange={(e) => setField(f.key, e.target.value)}
                  className={`${INPUT_BASE} mt-1 w-full`}
                  required
                />
              </label>
            );
          })}
        </div>

        <div className="mt-5 flex items-center gap-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "Đang dự đoán…" : "Dự đoán cụm"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            Đặt lại
          </button>
        </div>

        {submitErr && (
          <div className="mt-3">
            <ErrorBox error={submitErr} />
          </div>
        )}
      </form>

      {/* ─── Kết quả ───────────────────────────── */}
      <div className="space-y-4 lg:col-span-3">
        {!result && !loading && <Placeholder />}
        {result && <ResultView result={result} featureLabel={featureLabel} featureFmt={featureFmt} />}
      </div>
    </div>
  );
}

/* ─── Placeholder ─────────────────────────── */
function Placeholder() {
  return (
    <div className={`${CARD_BASE} flex min-h-[320px] flex-col items-center justify-center p-8 text-center`}>
      <div className="grid h-14 w-14 place-items-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
        <Sparkles className="h-6 w-6" />
      </div>
      <p className={`${TEXT_SUBTITLE} mt-4`}>Chưa có kết quả</p>
      <p className={`${TEXT_MUTED} mt-1 max-w-xs`}>Nhập thông tin khóa học ở form bên trái rồi bấm "Dự đoán cụm".</p>
    </div>
  );
}

/* ─── Result ──────────────────────────────── */
function ResultView({ result, featureLabel, featureFmt }) {
  const winner = result.cluster;

  return (
    <>
      {/* Hero card */}
      <section className={`${CARD_BASE} p-5 sm:p-6`}>
        <p className={TEXT_EYEBROW}>Kết quả dự đoán</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{result.name}</h3>
            {result.desc && <p className={`${TEXT_MUTED} mt-1`}>{result.desc}</p>}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Độ phù hợp
            </p>
            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {(result.affinity * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        {result.warnings?.length > 0 && (
          <div className="mt-4 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <ul className="space-y-0.5">
              {result.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Score bars */}
      <section className={`${CARD_BASE} p-4 sm:p-6`}>
        <h3 className={TEXT_SUBTITLE}>Điểm tương đồng theo cụm</h3>
        <p className={`${TEXT_MUTED} mt-1`}>Độ gần tương đối — không phải xác suất đã hiệu chỉnh.</p>
        <div className="mt-4 space-y-3">
          {result.scores.map((s) => {
            const isWinner = s.cluster === winner;
            const color = COLORS[s.cluster % COLORS.length];
            const pct = s.affinity * 100;
            return (
              <div key={s.cluster}>
                <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                  <span
                    className={`truncate font-medium ${
                      isWinner ? "text-slate-900 dark:text-slate-100" : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {s.name}
                    {isWinner && (
                      <span className="ml-2 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                        chọn
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-600 dark:text-slate-400">{pct.toFixed(2)}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(pct, 0.5)}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                  Khoảng cách tới tâm cụm: {s.distance}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Compare */}
      <section className={`${CARD_BASE} overflow-hidden`}>
        <div className="p-4 sm:p-6">
          <h3 className={TEXT_SUBTITLE}>So sánh với trung vị cụm</h3>
          <p className={`${TEXT_MUTED} mt-1`}>Giá trị bạn nhập so với giá trị điển hình của cụm được chọn.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={TABLE_HEAD}>
              <tr>
                <th className={`${TABLE_TH} text-left`}>Đặc trưng</th>
                <th className={`${TABLE_TH} text-right`}>Giá trị nhập</th>
                <th className={`${TABLE_TH} text-right`}>Trung vị cụm</th>
                <th className={`${TABLE_TH} text-right`}>Chênh lệch</th>
              </tr>
            </thead>
            <tbody>
              {result.compare.map((c) => {
                const diff = c.value - c.cluster_median;
                const pct = c.cluster_median ? (diff / c.cluster_median) * 100 : 0;
                const isClose = Math.abs(pct) < 1;
                const tone = isClose
                  ? "text-slate-500 dark:text-slate-400"
                  : diff > 0
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-emerald-600 dark:text-emerald-400";
                return (
                  <tr key={c.feature} className={TABLE_ROW}>
                    <td className={`${TABLE_TD} font-medium text-slate-700 dark:text-slate-200`}>
                      {featureLabel(c.feature)}
                    </td>
                    <td className={`${TABLE_TD} text-right text-slate-700 dark:text-slate-200`}>
                      {featureFmt(c.feature)(c.value)}
                    </td>
                    <td className={`${TABLE_TD} text-right text-slate-500 dark:text-slate-400`}>
                      {featureFmt(c.feature)(c.cluster_median)}
                    </td>
                    <td className={`${TABLE_TD} text-right font-medium tabular-nums ${tone}`}>
                      {isClose ? "≈" : `${diff > 0 ? "+" : ""}${pct.toFixed(1)}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
