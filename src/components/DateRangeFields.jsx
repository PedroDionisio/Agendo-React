import { inputClass } from "../utils/styles";

function DateRangeFields({ startDate, endDate, onChange, idPrefix = "task" }) {
  function handleStartChange(value) {
    const newEnd = !endDate || endDate < value ? value : endDate;
    onChange({ startDate: value, endDate: newEnd });
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1">
        <label
          htmlFor={`${idPrefix}-start`}
          className="block text-xs font-medium text-muted"
        >
          Início
        </label>
        <input
          id={`${idPrefix}-start`}
          type="date"
          value={startDate}
          onChange={(e) => handleStartChange(e.target.value)}
          className={inputClass}
        />
      </div>
      <div className="space-y-1">
        <label
          htmlFor={`${idPrefix}-end`}
          className="block text-xs font-medium text-muted"
        >
          Fim
        </label>
        <input
          id={`${idPrefix}-end`}
          type="date"
          value={endDate}
          min={startDate}
          onChange={(e) => onChange({ startDate, endDate: e.target.value })}
          className={inputClass}
        />
      </div>
    </div>
  );
}

export default DateRangeFields;
