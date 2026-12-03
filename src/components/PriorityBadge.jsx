import { Star } from "lucide-react";

function PriorityBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800">
      <Star
        size={12}
        aria-hidden="true"
        className="fill-amber-400 text-amber-600"
      />
      Prioritária
    </span>
  );
}

export default PriorityBadge;
