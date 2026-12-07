import { NavLink } from "react-router-dom";

const TABS = [
  { to: "/tarefas", label: "Tarefas" },
  { to: "/tarefas/arquivo", label: "Arquivo" },
];

function TasksTabs() {
  return (
    <nav aria-label="Secções das tarefas" className="border-b border-line">
      <ul className="-mb-px flex gap-4">
        {TABS.map(({ to, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                `inline-block border-b-2 px-1 pb-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-accent text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`
              }
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default TasksTabs;
