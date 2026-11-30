import useDashboardData from "../../hooks/useDashboardData";
import { CARD_BASE, TEXT_SUBTITLE, TEXT_MUTED } from "../../utils/style";
import { COLORS, fmtNum } from "../../lib/format";
import { LoadingBox, ErrorBox } from "../Common";

const SECTIONS = [
  { key: "topic_by_cluster", title: "Chủ đề theo cụm" },
  { key: "level_by_cluster", title: "Trình độ theo cụm" },
  { key: "price_list_bin_by_cluster", title: "Khoảng giá gốc theo cụm" },
];

export default function BreakdownTab() {
  const { data, error } = useDashboardData();
  if (error) return <ErrorBox error={error} />;
  if (!data) return <LoadingBox />;

  const { breakdown, clusters } = data;
  const nameOf = (id) => clusters.find((c) => c.cluster === id)?.name ?? `Cụm ${id}`;

  return (
    <div className="space-y-6">
      {SECTIONS.map(({ key, title }) => {
        const sec = breakdown[key];
        if (!sec) return null;
        return (
          <section key={key} className={`${CARD_BASE} p-4 sm:p-6`}>
            <h2 className={TEXT_SUBTITLE}>{title}</h2>
            <p className={`${TEXT_MUTED} mt-1`}>Tỉ lệ phần trăm trên tổng số khóa học của mỗi cụm.</p>

            <div className="mt-4 space-y-4">
              {sec.rows.map((row) => (
                <div key={row.cluster}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{nameOf(row.cluster)}</span>
                    <span className={TEXT_MUTED}>{fmtNum(row.total)} khóa học</span>
                  </div>

                  <div className="flex h-7 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                    {sec.keys.map((k, i) => {
                      const pct = row.total ? (row[k] / row.total) * 100 : 0;
                      if (pct <= 0) return null;
                      return (
                        <div
                          key={k}
                          style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }}
                          className="flex items-center justify-center text-[11px] font-semibold text-white"
                          title={`${k}: ${fmtNum(row[k])} (${pct.toFixed(1)}%)`}
                        >
                          {pct >= 8 ? `${pct.toFixed(0)}%` : ""}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              {sec.keys.map((k, i) => (
                <span key={k} className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {k}
                </span>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
