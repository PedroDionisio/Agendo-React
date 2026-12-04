import { AlertTriangle, CalendarCheck, ListTodo, Star } from "lucide-react";
import CreatedCompletedChart from "../components/CreatedCompletedChart";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import StatCard from "../components/StatCard";
import TaskMiniList from "../components/TaskMiniList";
import TasksByAreaChart from "../components/TasksByAreaChart";
import Title from "../components/Title";
import { useAuth } from "../contexts/AuthContext";
import { useTasks } from "../hooks/useTasks";
import { todayISO } from "../utils/dates";
import {
  getCreatedVsCompleted,
  getStats,
  getTasksByArea,
  getTodayTasks,
  getUpcomingTasks,
} from "../utils/homeStats";
import { NEXT_DAYS } from "../utils/taskFilters";

const dateFormatter = new Intl.DateTimeFormat("pt-PT", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

function HomePage() {
  const { user } = useAuth();
  const { tasks, isLoading, error } = useTasks();

  const firstName = user.name.split(" ")[0];
  const today = todayISO();

  if (isLoading) return <Loader />;
  if (error) return <ErrorMessage>{error.message}</ErrorMessage>;

  const stats = getStats(tasks, today);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Title>Olá {firstName}</Title>
        <p className="text-muted first-letter:uppercase">
          {dateFormatter.format(new Date())}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          to="/tarefas?filtro=pendentes"
          icon={<ListTodo size={16} />}
          label="Por fazer"
          value={stats.pending}
        />
        <StatCard
          to="/tarefas?prazo=atrasadas"
          icon={<AlertTriangle size={16} />}
          label="Atrasadas"
          value={stats.overdue}
          tone="danger"
        />
        <StatCard
          to="/tarefas?filtro=pendentes&prazo=hoje"
          icon={<CalendarCheck size={16} />}
          label="Para hoje"
          value={stats.today}
        />
        <StatCard
          to="/tarefas?filtro=pendentes&prioritarias=sim"
          icon={<Star size={16} />}
          label="Prioritárias"
          value={stats.priority}
          tone="warning"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TaskMiniList
          title="Hoje"
          tasks={getTodayTasks(tasks, today)}
          emptyMessage="Não tens tarefas para hoje."
          moreLink="/tarefas?prazo=hoje"
        />
        <TaskMiniList
          title={`Próximos ${NEXT_DAYS} dias`}
          tasks={getUpcomingTasks(tasks, today, NEXT_DAYS)}
          emptyMessage={`Não tens tarefas nos próximos ${NEXT_DAYS} dias.`}
          moreLink="/tarefas?filtro=pendentes&prazo=proximos"
          showDates
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <CreatedCompletedChart data={getCreatedVsCompleted(tasks, today)} />
        <TasksByAreaChart data={getTasksByArea(tasks)} />
      </div>
    </div>
  );
}

export default HomePage;
