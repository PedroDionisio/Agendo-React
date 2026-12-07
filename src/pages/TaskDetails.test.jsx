import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import TaskDetails from "./TaskDetails";
import { db } from "../test/db";
import { addTask } from "../test/factories";
import { renderWithProviders } from "../test/renderWithProviders";
import { taskPath } from "../utils/taskUrl";

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

async function open(task) {
  await renderWithProviders(<TaskDetails />, { route: taskPath({ id: task.id, title: task.title }), path: "/tarefas/:taskSlug" });
}

describe("TaskDetails", () => {
  it("abre uma tarefa ativa sem pedidos extra", async () => {
    const task = addTask({ id: "a1b2c3d4-0000-4000-8000-000000000001", title: "Ativa" });
    await open(task);
    expect(await screen.findByRole("heading", { name: "Ativa" })).toBeInTheDocument();
    expect(db.calls.filter((c) => c === "GET /rest/v1/tasks")).toHaveLength(1);
  });

  it("abre uma tarefa do arquivo (vai buscá-la à base de dados)", async () => {
    const task = addTask({
      id: "b2c3d4e5-0000-4000-8000-000000000002",
      title: "Do arquivo",
      is_completed: true,
      completed_at: daysAgo(60),
    });
    await open(task);
    expect(await screen.findByRole("heading", { name: "Do arquivo" })).toBeInTheDocument();
    expect(screen.getByText("Concluída")).toBeInTheDocument();
  });

  it("não abre uma tarefa arquivada de outra conta", async () => {
    const task = addTask({
      id: "c3d4e5f6-0000-4000-8000-000000000003",
      title: "Do Bruno",
      user_id: "22222222-2222-2222-2222-222222222222",
      is_completed: true,
      completed_at: daysAgo(60),
    });
    await open(task);
    expect(await screen.findByText("Esta tarefa não existe ou foi apagada.")).toBeInTheDocument();
  });

  it("um endereço inventado mostra que a tarefa não existe", async () => {
    await renderWithProviders(<TaskDetails />, { route: "/tarefas/qualquer-coisa", path: "/tarefas/:taskSlug" });
    expect(await screen.findByText("Esta tarefa não existe ou foi apagada.")).toBeInTheDocument();
  });
});
