// src/components/tabs/ClustersTab.jsx
import useDashboardData from "../../hooks/useDashboardData";
import { CARD_BASE, TEXT_SUBTITLE, TEXT_MUTED } from "../../utils/style";
import { COLORS, fmtNum, fmtVND } from "../../lib/format";
import { LoadingBox, ErrorBox } from "../Common";

export default function ClustersTab() {
  const { data, error } = useDashboardData();
  if (error) return <ErrorBox error={error} />;
  if (!data) return <LoadingBox />;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {data.clusters.map((c, i) => {
        const color = COLORS[i % COLORS.length];
        return (
          <article key={c.cluster} className={`${CARD_BASE} flex flex-col overflow-hidden`}>
            <div className="h-1.5" style={{ backgroundColor: color }} />

            <div className="flex flex-1 flex-col p-5">
              {/* Header */}
              <div className="flex items-center justify-between gap-3">
                <h3 className={TEXT_SUBTITLE}>{c.name}</h3>
                <span
                  className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold text-white"
                  style={{ backgroundColor: color }}
                >
                  {fmtNum(c.pct, 2)}%
                </span>
              </div>
              <p className={`${TEXT_MUTED} mt-1`}>{fmtNum(c.n_courses)} khóa học</p>

              {/* Mô tả cụm (mới) */}
              {c.desc && (
                <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-600 ring-1 ring-slate-200/70 dark:bg-slate-800/60 dark:text-slate-300 dark:ring-slate-800">
                  {c.desc}
                </p>
              )}

              {/* Chỉ số */}
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <Stat label="Giá gốc (TB)" value={fmtVND(c.price_list_mean)} />
                <Stat label="Giá gốc (Median)" value={fmtVND(c.price_list_median)} />
                <Stat label="Rating (TB)" value={fmtNum(c.rating_mean, 2)} />
                <Stat label="Số đánh giá (TB)" value={fmtNum(c.num_ratings_mean)} />
                <Stat label="Số giờ (TB)" value={fmtNum(c.hours_mean, 1)} />
                <Stat label="Bài giảng (TB)" value={fmtNum(c.lectures_mean)} />
                <Stat label="Giảm giá (TB)" value={`${fmtNum(c.discount_pct_mean, 1)}%`} />
                <Stat label="Giảm giá (Median)" value={`${fmtNum(c.discount_pct_median, 1)}%`} />
              </dl>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">{value}</dd>
    </div>
  );
}
