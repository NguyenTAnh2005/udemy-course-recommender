import { useEffect, useMemo, useState } from "react";
import useCourses from "../../hooks/useCourses";
import useFilters from "../../hooks/useFilters";
import { CARD_BASE, TEXT_SUBTITLE, TEXT_MUTED, INPUT_BASE } from "../../utils/style";
import { COLORS, fmtNum, fmtVND } from "../../lib/format";
import Pagination from "../Pagination";
import { LoadingBox, ErrorBox, TableSkeleton } from "../Common";

const SORT_OPTIONS = [
  { value: "num_ratings", label: "Số đánh giá" },
  { value: "rating", label: "Rating" },
  { value: "price_now", label: "Giá hiện tại" },
  { value: "hours", label: "Số giờ" },
  { value: "discount_pct", label: "Giảm giá" },
  { value: "title", label: "Tên" },
];
const PAGE_SIZES = [10, 20, 50, 100];

export default function CoursesTab() {
  const { filters, error: filterErr } = useFilters();

  const [q, setQ] = useState("");
  const [clusters, setClusters] = useState([]);
  const [topics, setTopics] = useState([]);
  const [level, setLevel] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("");
  const [minRatings, setMinRatings] = useState("");
  const [sort, setSort] = useState("num_ratings");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => {
    setPage(1);
  }, [q, clusters, topics, level, minPrice, maxPrice, minRating, minRatings, sort, order, pageSize]);

  const params = useMemo(
    () => ({
      q: q || undefined,
      cluster: clusters,
      topic: topics,
      level: level || undefined,
      min_price: minPrice || undefined,
      max_price: maxPrice || undefined,
      min_rating: minRating || undefined,
      min_ratings: minRatings || undefined,
      sort,
      order,
      page,
      page_size: pageSize,
    }),
    [q, clusters, topics, level, minPrice, maxPrice, minRating, minRatings, sort, order, page, pageSize],
  );

  const { data, loading, error } = useCourses(params);

  const toggle = (arr, setArr, v) => setArr(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const resetFilters = () => {
    setQ("");
    setClusters([]);
    setTopics([]);
    setLevel("");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setMinRatings("");
    setSort("num_ratings");
    setOrder("desc");
    setPageSize(20);
  };

  if (filterErr) return <ErrorBox error={filterErr} />;
  if (!filters) return <LoadingBox label="Đang tải bộ lọc…" />;

  return (
    <div className="space-y-4">
      <section className={`${CARD_BASE} p-4 sm:p-6`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className={TEXT_SUBTITLE}>Bộ lọc</h2>
            <p className={`${TEXT_MUTED} mt-1`}>Kết hợp nhiều điều kiện để thu hẹp danh sách.</p>
          </div>
          <button
            onClick={resetFilters}
            className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Đặt lại
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Tìm theo tên">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="vd. python, react…"
              className={`${INPUT_BASE} w-full`}
            />
          </Field>
          <Field label="Trình độ">
            <select value={level} onChange={(e) => setLevel(e.target.value)} className={`${INPUT_BASE} w-full`}>
              <option value="">Tất cả</option>
              {filters.levels.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Giá từ (₫)">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder={String(filters.min_price)}
              className={`${INPUT_BASE} w-full`}
            />
          </Field>
          <Field label="Giá đến (₫)">
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder={String(filters.max_price)}
              className={`${INPUT_BASE} w-full`}
            />
          </Field>
          <Field label="Rating ≥">
            <input
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              placeholder="0"
              className={`${INPUT_BASE} w-full`}
            />
          </Field>
          <Field label="Số đánh giá ≥">
            <input
              type="number"
              min="0"
              value={minRatings}
              onChange={(e) => setMinRatings(e.target.value)}
              placeholder="0"
              className={`${INPUT_BASE} w-full`}
            />
          </Field>
          <Field label="Sắp xếp theo">
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${INPUT_BASE} w-full`}>
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Thứ tự">
            <select value={order} onChange={(e) => setOrder(e.target.value)} className={`${INPUT_BASE} w-full`}>
              <option value="desc">Giảm dần</option>
              <option value="asc">Tăng dần</option>
            </select>
          </Field>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cụm
            </p>
            <div className="flex flex-wrap gap-2">
              {filters.clusters.map((c) => (
                <Chip
                  key={c}
                  active={clusters.includes(c)}
                  onClick={() => toggle(clusters, setClusters, c)}
                  color={COLORS[c % COLORS.length]}
                >
                  Cụm {c}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Chủ đề
            </p>
            <div className="flex flex-wrap gap-2">
              {filters.topics.map((t) => (
                <Chip key={t} active={topics.includes(t)} onClick={() => toggle(topics, setTopics, t)}>
                  {t}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={`${CARD_BASE} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
          <h2 className={TEXT_SUBTITLE}>Danh sách khóa học</h2>
          <div className="flex items-center gap-2 text-sm">
            <span className={TEXT_MUTED}>Hiển thị</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className={`${INPUT_BASE} !px-2 !py-1 text-sm`}
            >
              {PAGE_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <span className={TEXT_MUTED}>/ trang</span>
          </div>
        </div>

        {loading && (
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full w-1/3 animate-pulse rounded-r bg-indigo-500" />
          </div>
        )}

        {error && (
          <div className="p-4">
            <ErrorBox error={error} />
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-3 py-3 text-left font-medium">Khóa học</th>
                <th className="px-3 py-3 text-left font-medium">Chủ đề</th>
                <th className="px-3 py-3 text-left font-medium">Trình độ</th>
                <th className="px-3 py-3 text-right font-medium">Rating</th>
                <th className="px-3 py-3 text-right font-medium">Đánh giá</th>
                <th className="px-3 py-3 text-right font-medium">Giờ</th>
                <th className="px-3 py-3 text-right font-medium">Giá</th>
                <th className="px-3 py-3 text-right font-medium">Giảm</th>
                <th className="px-3 py-3 text-center font-medium">Cụm</th>
              </tr>
            </thead>
            <tbody>
              {loading && data.items.length === 0 ? (
                <TableSkeleton rows={pageSize > 20 ? 10 : pageSize} cols={9} />
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    <tr>{/* ...các <th> giữ nguyên... */}</tr>
                  </thead>
                  <tbody>{/* ...map items giữ nguyên... */}</tbody>
                </table>
              )}
              {data.items.map((c) => (
                <tr
                  key={c.id}
                  className="border-t border-slate-100 hover:bg-slate-50/60 dark:border-slate-800 dark:hover:bg-slate-800/40"
                >
                  <td className="max-w-[22rem] px-3 py-2.5">
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noreferrer"
                      className="line-clamp-2 font-medium text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
                    >
                      {c.title}
                    </a>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{c.topic}</td>
                  <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{c.levels || "—"}</td>
                  <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-200">{fmtNum(c.rating, 2)}</td>
                  <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-200">{fmtNum(c.num_ratings)}</td>
                  <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-200">{fmtNum(c.hours, 1)}</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                    {fmtVND(c.price_now)}
                  </td>
                  <td className="px-3 py-2.5 text-right text-rose-600 dark:text-rose-400">
                    {fmtNum(c.discount_pct, 1)}%
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className="inline-block rounded-full px-2 py-0.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: COLORS[c.cluster % COLORS.length] }}
                    >
                      {c.cluster}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 p-4 sm:p-6 dark:border-slate-800">
          <Pagination page={page} pageSize={pageSize} total={data.total} onPageChange={setPage} />
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}

function Chip({ active, onClick, children, color }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? "border-transparent text-white"
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      }`}
      style={active ? { backgroundColor: color || "#6366f1" } : undefined}
    >
      {children}
    </button>
  );
}
