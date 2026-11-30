import { NavLink } from "react-router-dom";
import { LayoutDashboard, Boxes, BarChart3, ListFilter, Sparkles } from "lucide-react";

const TABS = [
  { to: "/overview", label: "Tổng quan", icon: LayoutDashboard },
  { to: "/clusters", label: "Cụm", icon: Boxes },
  { to: "/breakdown", label: "Phân bổ", icon: BarChart3 },
  { to: "/courses", label: "Khóa học", icon: ListFilter },
  { to: "/predict", label: "Dự đoán", icon: Sparkles }, // ← MỚI
];

export default function Tabs() {
  return (
    <div className="-mx-1 overflow-x-auto">
      <nav className="flex gap-1 pb-px" role="tablist">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group relative inline-flex items-center gap-2 whitespace-nowrap rounded-t-lg px-3.5 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`h-4 w-4 ${isActive ? "" : "opacity-70"}`} />
                <span>{label}</span>
                {isActive && (
                  <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
