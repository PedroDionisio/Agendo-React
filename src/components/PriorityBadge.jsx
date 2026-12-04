import { Star } from "lucide-react";

function PriorityBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-0.5 font-medium text-warning">
      <Star
        size={12}
        aria-hidden="true"
        className="fill-star text-star-line"
      />
      Prioritária
    </span>
  );
}

export default PriorityBadge;
