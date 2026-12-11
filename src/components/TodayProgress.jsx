import { isOnDay, isOverdue, todayISO } from "../utils/dates";

function TodayProgress({ tasks }) {
  const today = todayISO();
  const todayTasks = tasks.filter((task) => isOnDay(task, today));
  const doneToday = todayTasks.filter((task) => task.isCompleted).length;
  const pending = tasks.filter((task) => !task.isCompleted).length;
  const overdue = tasks.filter((task) => isOverdue(task, today)).length;
  const percent = todayTasks.length
    ? Math.round((doneToday / todayTasks.length) * 100)
    : 0;

  return (
    <div className="space-y-2">
      {todayTasks.length > 0 ? (
        <>
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">
              Hoje: {doneToday} de {todayTasks.length} concluídas
            </span>
            <span className="text-muted">{percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Progresso de hoje"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 overflow-hidden rounded-full bg-line"
          >
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </>
      ) : (
        <p className="text-sm font-medium">Sem tarefas para hoje</p>
      )}
      <p className="text-xs text-muted">
        {pending} por fazer no total
        {overdue > 0 && (
          <>
            {" · "}
            <span className="font-medium text-danger">
              {overdue} {overdue === 1 ? "atrasada" : "atrasadas"}
            </span>
          </>
        )}
      </p>
    </div>
  );
}

export default TodayProgress;
