// src/hooks/usePredictMeta.js
import { useEffect, useState } from "react";

export default function usePredictMeta() {
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/predict/meta")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setMeta)
      .catch(setError);
  }, []);

  return { meta, error };
}
