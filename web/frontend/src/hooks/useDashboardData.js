// src/hooks/useDashboardData.js
import { useOutletContext } from "react-router-dom";

export default function useDashboardData() {
  return useOutletContext(); // { data, error }
}
