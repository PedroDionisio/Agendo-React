import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import { selectClass } from "../../utils/styles";
import { SORT_OPTIONS } from "../../utils/taskSort";

const CALENDAR_VIEWS = [
  { value: "mes", label: "Mês" },
  { value: "semana", label: "Semana" },
];

function PreferencesSettings() {
  const { user, updatePreferences } = useAuth();
  const [pending, setPending] = useState(null);
  const isSaving = pending !== null;
  const calendarView = pending?.calendarView ?? user.calendarView;
  const taskSort = pending?.taskSort ?? user.taskSort;

  async function save(changes) {
    setPending(changes);
    try {
      await updatePreferences(changes);
      toast.success("Preferência guardada.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="space-y-6 rounded-xl border border-line bg-surface p-5 sm:p-8">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">As minhas preferências</h2>
        <p className="text-sm text-muted">
          Escolhe como o calendário e a lista de tarefas abrem. Podes sempre
          mudar na própria página.
        </p>
      </div>

      <fieldset disabled={isSaving}>
        <legend className="mb-2 text-sm font-medium">
          O calendário abre em
        </legend>
        <div className="flex flex-wrap gap-2">
          {CALENDAR_VIEWS.map(({ value, label }) => {
            const isChecked = calendarView === value;
            return (
              <label
                key={value}
                className={`flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                  isChecked
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-control text-ink hover:bg-canvas"
                }`}
              >
                <input
                  type="radio"
                  name="calendar-view"
                  value={value}
                  checked={isChecked}
                  onChange={() => save({ calendarView: value })}
                  className="accent-accent"
                />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="default-sort" className="block text-sm font-medium">
          A lista de tarefas abre ordenada por
        </label>
        <select
          id="default-sort"
          value={taskSort}
          onChange={(e) => save({ taskSort: e.target.value })}
          disabled={isSaving}
          className={`${selectClass} sm:w-64`}
        >
          {SORT_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

export default PreferencesSettings;
