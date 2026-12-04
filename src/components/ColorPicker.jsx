import { useRef } from "react";
import { Check } from "lucide-react";
import { TAG_COLORS } from "../utils/tagColors";

const KEYS = Object.keys(TAG_COLORS);

function ColorPicker({ value, onChange }) {
  const buttonsRef = useRef([]);

  function handleKeyDown(e, index) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      e.key
    ];
    if (!step) return;

    e.preventDefault();
    const next = (index + step + KEYS.length) % KEYS.length;
    onChange(KEYS[next]);
    buttonsRef.current[next].focus();
  }

  return (
    <div role="radiogroup" aria-label="Cor da área" className="flex gap-1.5">
      {KEYS.map((key, index) => {
        const { label, solid } = TAG_COLORS[key];
        const isSelected = key === value;

        return (
          <button
            key={key}
            ref={(element) => (buttonsRef.current[index] = element)}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={label}
            title={label}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onChange(key)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`flex h-6 w-6 items-center justify-center rounded-full text-on-tag-solid transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isSelected ? "ring-2 ring-ink ring-offset-2" : ""
            }`}
            style={{ backgroundColor: solid }}
          >
            {isSelected && <Check size={14} strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );
}

export default ColorPicker;
