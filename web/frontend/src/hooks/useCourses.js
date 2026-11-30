// src/hooks/useCourses.js
import { useEffect, useState } from "react";

const EMPTY = { total: 0, items: [], page: 1, page_size: 20 };

export default function useCourses(params) {
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // key dạng chuỗi để so sánh content, tránh refetch khi params đổi tham chiếu
  const key = JSON.stringify(params);

  useEffect(() => {
    const p = JSON.parse(key);
    const qs = new URLSearchParams();
    Object.entries(p).forEach(([k, v]) => {
      if (v == null || v === "") return;
      if (Array.isArray(v)) {
        if (v.length === 0) return;
        v.forEach((x) => qs.append(k, x));
      } else {
        qs.append(k, v);
      }
    });

    const ctrl = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/courses?${qs.toString()}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((res) => {
        setData(res);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(e);
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });

    return () => ctrl.abort();
  }, [key]);

  return { data, loading, error };
}
