import AddTask from "../components/AddTask";
import ErrorMessage from "../components/ErrorMessage";
import Tasks from "../components/Tasks";
import Title from "../components/Title";
import { useAuth } from "../contexts/AuthContext";
import { useTasks } from "../hooks/useTasks";

function TasksPage() {
  const { user } = useAuth();
  const { error } = useTasks();
  const firstName = user.name.split(" ")[0];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Title>Tarefas</Title>
        <p className="text-muted">Olá {firstName}, o que há para fazer hoje?</p>
      </div>

      {error && <ErrorMessage>{error.message}</ErrorMessage>}
      <AddTask />
      <Tasks />
    </div>
  );
}

export default TasksPage;
