import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ArchivePage from "./ArchivePage";
import { db } from "../test/db";
import { addTag, addTask } from "../test/factories";
import { renderWithProviders } from "../test/renderWithProviders";

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
const at = (y, m, d) => new Date(y, m - 1, d, 12).toISOString();
const archived = (title, completedAt, extra = {}) =>
  addTask({ title, is_completed: true, completed_at: completedAt, ...extra });

async function setup(route = "/tarefas/arquivo") {
  const user = userEvent.setup();
  await renderWithProviders(<ArchivePage />, { route, path: "/tarefas/arquivo" });
  await screen.findByText(/ficam aqui/);
  return user;
}

const titles = () => screen.queryAllByRole("link").filter((a) => a.hasAttribute("data-task-link")).map((a) => a.textContent);

describe("ArchivePage", () => {
  it("mostra só as concluídas há mais de 30 dias", async () => {
    archived("Arquivada", daysAgo(40));
    archived("Recente", daysAgo(10));
    addTask({ title: "Por fazer", created_at: "2025-01-01T10:00:00Z" });
    await setup();
    await screen.findByRole("link", { name: "Arquivada" });
    expect(titles()).toEqual(["Arquivada"]);
  });

  it("agrupa por mês, da mais recente para a mais antiga", async () => {
    archived("Outubro", at(2025, 10, 5));
    archived("Novembro", at(2025, 11, 20));
    await setup();
    await screen.findByRole("link", { name: "Novembro" });
    const groups = screen.getAllByRole("region");
    expect(groups.map((g) => g.getAttribute("aria-label"))).toEqual(["novembro de 2025", "outubro de 2025"]);
    expect(within(groups[0]).getByText("Concluída a 20/11/2025")).toBeInTheDocument();
  });

  it("carrega 50 de cada vez da base de dados", async () => {
    for (let i = 0; i < 120; i++) archived(`Antiga ${i}`, daysAgo(40 + i));
    const user = await setup();
    await screen.findByText("A mostrar 50 de 120");
    expect(titles()).toHaveLength(50);
    await user.click(screen.getByRole("button", { name: "Ver mais 50" }));
    await screen.findByText("A mostrar 100 de 120");
    await user.click(screen.getByRole("button", { name: "Ver mais 20" }));
    await screen.findByText("A mostrar 120 de 120");
    expect(screen.queryByRole("button", { name: /Ver mais/ })).not.toBeInTheDocument();
    expect(db.calls.filter((c) => c === "GET /rest/v1/tasks")).toHaveLength(3);
  });

  it("filtra por ano e mês (dezembro inclui o dia 31)", async () => {
    archived("31 de dezembro", at(2025, 12, 31));
    archived("1 de janeiro", at(2026, 1, 1));
    archived("Novembro", at(2025, 11, 30));
    const user = await setup();
    await screen.findByRole("link", { name: "Novembro" });
    await user.selectOptions(screen.getByLabelText("Ano"), "2025");
    await user.selectOptions(screen.getByLabelText("Mês"), "12");
    await waitFor(() => expect(titles()).toEqual(["31 de dezembro"]));
  });

  it("o mês só fica disponível depois de escolher o ano", async () => {
    await setup();
    expect(screen.getByLabelText("Mês")).toBeDisabled();
  });

  it("filtra por um dia específico", async () => {
    archived("Nesse dia", at(2025, 6, 15));
    archived("Dia seguinte", at(2025, 6, 16));
    const user = await setup();
    await screen.findByRole("link", { name: "Nesse dia" });
    await user.type(screen.getByLabelText("Concluída no dia"), "2025-06-15");
    await waitFor(() => expect(titles()).toEqual(["Nesse dia"]));
  });

  it("pesquisa pelo título, sem tratar o % como especial", async () => {
    archived("Relatório 50% feito", daysAgo(40));
    archived("Relatório final", daysAgo(41));
    const user = await setup();
    await screen.findByRole("link", { name: "Relatório final" });
    await user.type(screen.getByLabelText("Pesquisar no arquivo"), "50%");
    await waitFor(() => expect(titles()).toEqual(["Relatório 50% feito"]));
  });

  it("filtra por área, incluindo áreas arquivadas", async () => {
    const antiga = addTag({ name: "Projeto antigo", archived_at: daysAgo(10) });
    archived("Do projeto", daysAgo(40), { tagIds: [antiga.id] });
    archived("Pessoal", daysAgo(41));
    const user = await setup();
    await screen.findByRole("link", { name: "Pessoal" });
    await user.selectOptions(screen.getByLabelText("Área"), antiga.id);
    await waitFor(() => expect(titles()).toEqual(["Do projeto"]));
  });

  it("os filtros ficam no endereço e 'Limpar filtros' tira-os todos", async () => {
    archived("Antiga", at(2025, 3, 3));
    const user = await setup("/tarefas/arquivo?ano=2024");
    expect(await screen.findByText("Nenhuma tarefa arquivada corresponde aos filtros.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(await screen.findByRole("link", { name: "Antiga" })).toBeInTheDocument();
  });

  it("'Reabrir' tira a tarefa do arquivo e volta a pô-la por fazer", async () => {
    const task = archived("Para reabrir", daysAgo(45));
    const user = await setup();
    await user.click(await screen.findByRole("button", { name: "Reabrir Para reabrir" }));
    expect(await screen.findByText("Tarefa reaberta.")).toBeInTheDocument();
    expect(task.is_completed).toBe(false);
    await waitFor(() => expect(screen.queryByRole("link", { name: "Para reabrir" })).not.toBeInTheDocument());
  });

  it("sem tarefas arquivadas explica o que aparece ali", async () => {
    await setup();
    expect(
      await screen.findByText("Ainda não tens tarefas arquivadas. As tarefas concluídas há mais de 30 dias aparecem aqui."),
    ).toBeInTheDocument();
  });

  it("não mostra tarefas arquivadas de outra conta", async () => {
    archived("Do Bruno", daysAgo(40), { user_id: "22222222-2222-2222-2222-222222222222" });
    await setup();
    await screen.findByText(/Ainda não tens tarefas arquivadas/);
  });
});
