// src/App.jsx
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import OverviewTab from "./components/tabs/OverviewTab";
import ClustersTab from "./components/tabs/ClustersTab";
import BreakdownTab from "./components/tabs/BreakdownTab";
import CoursesTab from "./components/tabs/CoursesTab";
import PredictTab from "./components/tabs/PredictTab";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="/overview" element={<OverviewTab />} />
        <Route path="/clusters" element={<ClustersTab />} />
        <Route path="/breakdown" element={<BreakdownTab />} />
        <Route path="/courses" element={<CoursesTab />} />
        <Route path="/predict" element={<PredictTab />} /> {/* ← MỚI */}
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Route>
    </Routes>
  );
}
