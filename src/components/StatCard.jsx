import { Link } from "react-router-dom";

const TONES = {
  default: "text-accent",
  danger: "text-red-700",
  warning: "text-amber-700",
};

function StatCard({ to, icon, label, value, tone = "default" }) {
  return (
    <Link
      to={to}
      className="block rounded-xl border border-line bg-surface p-4 transition-colors hover:border-accent/40 hover:bg-canvas/60"
    >
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
        <span className={TONES[tone]} aria-hidden="true">
          {icon}
        </span>
        {label}
      </span>
      <span
        className={`mt-2 block text-3xl font-semibold ${tone === "danger" && value > 0 ? "text-red-700" : ""}`}
      >
        {value}
      </span>
    </Link>
  );
}

export default StatCard;
