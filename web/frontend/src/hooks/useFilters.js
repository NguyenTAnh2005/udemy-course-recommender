// src/hooks/useFilters.js
import { useEffect, useState } from "react";

export default function useFilters() {
  const [filters, setFilters] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/courses/filters")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setFilters)
      .catch(setError);
  }, []);

  return { filters, error };
}
