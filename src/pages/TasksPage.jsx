import AddTask from "../components/AddTask";
import ErrorMessage from "../components/ErrorMessage";
import Tasks from "../components/Tasks";
import TasksTabs from "../components/TasksTabs";
import Title from "../components/Title";
import { useTasks } from "../hooks/useTasks";

function TasksPage() {
  const { error } = useTasks();

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Title>Tarefas</Title>
        <TasksTabs />
      </div>

      {error && <ErrorMessage>{error.message}</ErrorMessage>}
      <AddTask />
      <Tasks />
    </div>
  );
}

export default TasksPage;
