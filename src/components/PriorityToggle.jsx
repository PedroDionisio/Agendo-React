import { Star } from "lucide-react";

function PriorityToggle({ isPriority, onToggle }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted">Prioridade</span>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isPriority}
        className={`inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-3 py-0.5 text-sm font-medium transition-colors ${
          isPriority
            ? "border-star-line bg-warning-soft text-warning"
            : "border-control text-muted hover:border-star-line hover:text-warning"
        }`}
      >
        <Star
          size={14}
          aria-hidden="true"
          className={isPriority ? "fill-star text-star-line" : ""}
        />
        Prioritária
      </button>
    </div>
  );
}

export default PriorityToggle;
