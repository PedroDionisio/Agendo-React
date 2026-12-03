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
            ? "border-amber-500/50 bg-amber-50 text-amber-800"
            : "border-line text-muted hover:border-amber-500/50 hover:text-amber-800"
        }`}
      >
        <Star
          size={14}
          aria-hidden="true"
          className={isPriority ? "fill-amber-400 text-amber-600" : ""}
        />
        Prioritária
      </button>
    </div>
  );
}

export default PriorityToggle;
