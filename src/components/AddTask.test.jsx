import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddTask from "./AddTask";
import { db } from "../test/db";
import { addTask, fillTasks } from "../test/factories";
import { ACTIVE_LIMIT_MESSAGE, TOTAL_LIMIT_MESSAGE } from "../test/handlers";
import { renderWithProviders } from "../test/renderWithProviders";

async function setup() {
  const user = userEvent.setup();
  await renderWithProviders(<AddTask />);
  const title = await screen.findByLabelText("Título da tarefa");
  return {
    user,
    title,
    description: screen.getByLabelText("Descrição da tarefa"),
    area: (name) => screen.findByRole("button", { name }),
    submit: () => user.click(screen.getByRole("button", { name: "Adicionar tarefa" })),
  };
}

describe("AddTask", () => {
  describe("uso normal", () => {
    it("cria a tarefa com os dados certos e limpa o formulário", async () => {
      const { user, title, area, submit } = await setup();
      await user.type(title, "Comprar pão");
      await user.click(await area("Pessoal"));
      await submit();

      expect(await screen.findByText("Tarefa criada.")).toBeInTheDocument();
      expect(db.lastCreateTask).toMatchObject({ p_title: "Comprar pão", p_tag_ids: ["tag-pessoal"], p_is_priority: false });
      await waitFor(() => expect(title).toHaveValue(""));
    });

    it("cria uma tarefa prioritária", async () => {
      const { user, title, area, submit } = await setup();
      await user.type(title, "Urgente");
      await user.click(await area("Trabalho"));
      await user.click(screen.getByRole("button", { name: "Prioritária" }));
      await submit();

      await screen.findByText("Tarefa criada.");
      expect(db.lastCreateTask.p_is_priority).toBe(true);
    });
  });

  describe("validações (nada é enviado)", () => {
    it("sem área mostra o erro e não envia nada", async () => {
      const { user, title, submit } = await setup();
      await user.type(title, "Sem área");
      await submit();

      expect(await screen.findByRole("alert")).toHaveTextContent("Escolhe pelo menos uma área.");
      expect(db.lastCreateTask).toBeUndefined();
    });

    it("sem título mostra o erro e não envia nada", async () => {
      const { user, area, submit } = await setup();
      await user.click(await area("Pessoal"));
      await submit();

      expect(await screen.findByRole("alert")).toHaveTextContent("Escreve um título para a tarefa.");
      expect(db.lastCreateTask).toBeUndefined();
    });
  });

  describe("limites de caracteres", () => {
    it("colar 300 caracteres no título fica com 255", async () => {
      const { user, title } = await setup();
      await user.click(title);
      await user.paste("x".repeat(300));
      expect(title.value).toHaveLength(255);
    });

    it("o contador da descrição só aparece ao escrever", async () => {
      const { user, description } = await setup();
      expect(screen.queryByText(/\/5000/)).not.toBeInTheDocument();
      await user.type(description, "Comprar pão");
      expect(screen.getByText("11/5000")).toBeInTheDocument();
    });

    it("colar 6000 caracteres na descrição fica com 5000 e o contador mostra 5000/5000", async () => {
      const { user, description } = await setup();
      await user.click(description);
      await user.paste("y".repeat(6000));
      expect(description.value).toHaveLength(5000);
      expect(screen.getByText("5000/5000")).toBeInTheDocument();
    });
  });

  describe("erros do servidor", () => {
    it("tarefa ativa 1001: mostra a mensagem do limite e não perde o que foi escrito", async () => {
      fillTasks(1000);
      const { user, title, area, submit } = await setup();
      await user.type(title, "Tarefa 1001");
      await user.click(await area("Pessoal"));
      await submit();

      expect(await screen.findByText(ACTIVE_LIMIT_MESSAGE)).toBeInTheDocument();
      expect(title).toHaveValue("Tarefa 1001");
      expect(db.tasks).toHaveLength(1000);
    });

    it("as tarefas no arquivo não contam para as 1000 ativas", async () => {
      fillTasks(999);
      addTask({ title: "Arquivada", is_completed: true, completed_at: new Date(Date.now() - 40 * 86400000).toISOString() });
      const { user, title, area, submit } = await setup();
      await user.type(title, "Cabe ainda");
      await user.click(await area("Pessoal"));
      await submit();
      expect(await screen.findByText("Tarefa criada.")).toBeInTheDocument();
    });

    it("tarefa 10 001 no total: mostra a mensagem do limite total", async () => {
      const old = new Date(Date.now() - 90 * 86400000).toISOString();
      for (let i = 0; i < 10000; i++) addTask({ title: `Antiga ${i}`, is_completed: true, completed_at: old });
      const { user, title, area, submit } = await setup();
      await user.type(title, "Mais uma");
      await user.click(await area("Pessoal"));
      await submit();
      expect(await screen.findByText(TOTAL_LIMIT_MESSAGE)).toBeInTheDocument();
    });

    it("falha genérica: mostra erro e mantém o formulário", async () => {
      db.failNext.createTask = true;
      const { user, title, area, submit } = await setup();
      await user.type(title, "Vai falhar");
      await user.click(await area("Pessoal"));
      await submit();

      expect(await screen.findByText("Não foi possível criar a tarefa.")).toBeInTheDocument();
      expect(title).toHaveValue("Vai falhar");
    });
  });
});
