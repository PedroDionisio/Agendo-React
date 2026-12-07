import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Tasks from "./Tasks";
import { addTask } from "../test/factories";
import { renderWithProviders } from "../test/renderWithProviders";

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

function addMany(count, extra = {}) {
  for (let i = 1; i <= count; i++)
    addTask({ title: `Tarefa ${String(i).padStart(2, "0")}`, created_at: `2026-11-01T10:${String(i).padStart(2, "0")}:00Z`, ...extra });
}

async function setup(route = "/tarefas") {
  const user = userEvent.setup();
  await renderWithProviders(<Tasks />, { route, path: "/tarefas" });
  const list = await screen.findByRole("list");
  return { user, list, items: () => within(list).getAllByRole("listitem") };
}

describe("Tasks: lista com 'Ver mais'", () => {
  it("com 60 tarefas mostra as primeiras 25", async () => {
    addMany(60);
    const { items } = await setup();
    expect(items()).toHaveLength(25);
    expect(screen.getByText("A mostrar 25 de 60")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver mais 25" })).toBeInTheDocument();
  });

  it("'Ver mais' acrescenta 25 de cada vez e no fim mostra só as que faltam", async () => {
    addMany(60);
    const { user, items } = await setup();
    await user.click(screen.getByRole("button", { name: "Ver mais 25" }));
    expect(items()).toHaveLength(50);
    await user.click(screen.getByRole("button", { name: "Ver mais 10" }));
    expect(items()).toHaveLength(60);
    expect(screen.getByText("A mostrar 60 de 60")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ver mais/ })).not.toBeInTheDocument();
  });

  it("depois de 'Ver mais', o foco vai para a primeira tarefa nova", async () => {
    addMany(30);
    const { user } = await setup();
    await user.click(screen.getByRole("button", { name: "Ver mais 5" }));
    await waitFor(() => expect(screen.getByRole("link", { name: "Tarefa 26" })).toHaveFocus());
  });

  it("com 25 ou menos não aparece o botão nem a contagem", async () => {
    addMany(25);
    const { items } = await setup();
    expect(items()).toHaveLength(25);
    expect(screen.queryByText(/A mostrar/)).not.toBeInTheDocument();
  });

  it("mudar de filtro volta às primeiras 25", async () => {
    addMany(60);
    const { user, items } = await setup();
    await user.click(screen.getByRole("button", { name: "Ver mais 25" }));
    expect(items()).toHaveLength(50);
    await user.click(screen.getByRole("button", { name: "Pendentes" }));
    expect(items()).toHaveLength(25);
  });

  it("a pesquisa conta só os resultados", async () => {
    addMany(60);
    const { user, items } = await setup();
    await user.type(screen.getByLabelText("Pesquisar tarefa"), "Tarefa 0");
    expect(items()).toHaveLength(9);
    expect(screen.queryByText(/A mostrar/)).not.toBeInTheDocument();
  });
});

describe("Tasks: ordem e arquivo", () => {
  it("as pendentes aparecem primeiro e as concluídas depois, a mais recente primeiro", async () => {
    addTask({ title: "Concluída há 5 dias", is_completed: true, completed_at: daysAgo(5), created_at: "2026-11-01T10:00:00Z" });
    addTask({ title: "Pendente", created_at: "2026-11-02T10:00:00Z" });
    addTask({ title: "Concluída ontem", is_completed: true, completed_at: daysAgo(1), created_at: "2026-11-03T10:00:00Z" });
    const { items } = await setup();
    expect(items().map((li) => within(li).getAllByRole("link")[0].textContent)).toEqual([
      "Pendente",
      "Concluída ontem",
      "Concluída há 5 dias",
    ]);
  });

  it("as concluídas há mais de 30 dias não aparecem (estão no arquivo)", async () => {
    addTask({ title: "Recente", is_completed: true, completed_at: daysAgo(29) });
    addTask({ title: "No arquivo", is_completed: true, completed_at: daysAgo(31) });
    await setup();
    expect(screen.getByRole("link", { name: "Recente" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "No arquivo" })).not.toBeInTheDocument();
  });

  it("uma tarefa por fazer muito antiga continua na lista", async () => {
    addTask({ title: "Esquecida", created_at: "2025-01-01T10:00:00Z", start_date: "2025-01-01", end_date: "2025-01-01" });
    await setup();
    expect(screen.getByRole("link", { name: "Esquecida" })).toBeInTheDocument();
  });
});
