import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import classicThemePlugin from "@fullcalendar/react/themes/classic";
import ptLocale from "@fullcalendar/react/locales/pt";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import { Check, Star } from "lucide-react";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import PriorityBadge from "../components/PriorityBadge";
import TagBadge from "../components/TagBadge";
import TaskDots from "../components/TaskDots";
import TaskDates from "../components/TaskDates";
import Title from "../components/Title";
import { useTasks } from "../hooks/useTasks";
import { useAuth } from "../contexts/AuthContext";
import { taskPath } from "../utils/taskUrl";
import { getDayStatus, tasksOnDay } from "../utils/calendarStatus";
import {
  addDaysISO,
  formatDateRange,
  todayISO,
  toISODate,
} from "../utils/dates";
import { useArchivedTasksInRange } from "../hooks/useArchivedTasksInRange";

function CalendarPage() {
  const { tasks: activeTasks, isLoading, error } = useTasks();
  const { user } = useAuth();
  const [selectedDay, setSelectedDay] = useState(todayISO());
  const [range, setRange] = useState(null);
  const archivedTasks = useArchivedTasksInRange(range);

  const tasks = useMemo(() => {
    const ids = new Set(activeTasks.map((task) => task.id));
    return [
      ...activeTasks,
      ...archivedTasks.filter((task) => !ids.has(task.id)),
    ];
  }, [activeTasks, archivedTasks]);

  const dayStatus = useMemo(() => getDayStatus(tasks), [tasks]);
  const dayTasks = tasksOnDay(tasks, selectedDay);

  function handleDatesSet({ start, end }) {
    const from = toISODate(start);
    const to = addDaysISO(toISODate(end), -1);
    setRange((current) =>
      current?.from === from && current?.to === to ? current : { from, to },
    );
  }

  function getDayLabel(day) {
    const status = dayStatus[day];
    if (!status) return "";

    const parts = [];
    if (status.pending) parts.push(`${status.pending} por concluir`);
    if (status.completed)
      parts.push(
        `${status.completed} ${status.completed === 1 ? "concluída" : "concluídas"}`,
      );
    if (status.priority)
      parts.push(
        `${status.priority} ${status.priority === 1 ? "prioritária" : "prioritárias"}`,
      );
    return parts.join(", ");
  }

  function renderDayWithDots(text, date) {
    const status = dayStatus[toISODate(date)];

    return (
      <span className="flex flex-col items-center gap-1">
        <span className="inline-flex items-center gap-0.5">
          {status?.priority > 0 && (
            <Star
              size={10}
              aria-hidden="true"
              className="fill-star text-star-line"
            />
          )}
          {text}
        </span>
        <TaskDots
          pending={status?.pending ?? 0}
          completed={status?.completed ?? 0}
        />
      </span>
    );
  }

  function renderDayHeader(info) {
    if (info.view.type !== "dayGridWeek") return info.text;
    return renderDayWithDots(info.text, info.date);
  }

  function getDayHint(dateText, date) {
    const label = getDayLabel(toISODate(date));
    return label ? `${dateText}, ${label}` : dateText;
  }

  if (isLoading) return <Loader />;
  if (error) return <ErrorMessage>{error.message}</ErrorMessage>;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Title>Calendário</Title>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-danger" />
            Por concluir
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-success" />
            Concluída
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Star
              size={12}
              aria-hidden="true"
              className="fill-star text-star-line"
            />
            Prioritária por concluir
          </span>
        </p>
      </div>

      <div className="calendar rounded-xl border border-line bg-surface p-3 sm:p-5">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin, classicThemePlugin]}
          initialView={
            user.calendarView === "semana" ? "dayGridWeek" : "dayGridMonth"
          }
          locale={ptLocale}
          datesSet={handleDatesSet}
          headerToolbar={{
            start: "prev,next today",
            center: "title",
            end: "dayGridMonth,dayGridWeek",
          }}
          buttons={{
            today: { text: "Hoje" },
            dayGridMonth: { text: "Mês" },
            dayGridWeek: { text: "Semana" },
          }}
          height="auto"
          fixedWeekCount={false}
          dayCellTopContent={(info) =>
            renderDayWithDots(info.dayNumberText, info.date)
          }
          dayHeaderContent={renderDayHeader}
          dayCellClass={(info) =>
            toISODate(info.date) === selectedDay ? "is-selected" : ""
          }
          dateClick={(info) => setSelectedDay(info.dateStr)}
          navLinks
          navLinkDayClick={(date) => setSelectedDay(toISODate(date))}
          navLinkHint={getDayHint}
        />
      </div>

      <section className="space-y-3" aria-live="polite">
        <h2 className="font-semibold">
          Tarefas de {formatDateRange(selectedDay, selectedDay)}
        </h2>

        {dayTasks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
            Não há tarefas neste dia.
          </p>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {dayTasks.map((task) => (
              <li key={task.id} className="flex items-start gap-3 px-4 py-3">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    task.isCompleted
                      ? "border-accent bg-accent text-on-accent"
                      : "border-control"
                  }`}
                >
                  {task.isCompleted && <Check size={12} strokeWidth={3} />}
                </span>
                <span className="sr-only">
                  {task.isCompleted ? "Concluída:" : "Pendente:"}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    to={taskPath(task)}
                    className={`block truncate font-medium hover:underline ${
                      task.isCompleted
                        ? "text-muted line-through decoration-accent decoration-2"
                        : ""
                    }`}
                  >
                    {task.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <TaskDates task={task} />
                    {task.isPriority && <PriorityBadge />}
                    {task.tags.map((tag) => (
                      <TagBadge key={tag.id} tag={tag} size="sm" />
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default CalendarPage;
