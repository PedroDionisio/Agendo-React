import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PreferencesSettings from "./PreferencesSettings";
import { ANA, db } from "../../test/db";
import { renderWithProviders } from "../../test/renderWithProviders";

async function setup() {
  const user = userEvent.setup();
  await renderWithProviders(<PreferencesSettings />);
  await screen.findByRole("heading", { name: "As minhas preferências" });
  return {
    user,
    month: screen.getByRole("radio", { name: "Mês" }),
    week: screen.getByRole("radio", { name: "Semana" }),
    sort: screen.getByLabelText("A lista de tarefas abre ordenada por"),
  };
}

describe("PreferencesSettings", () => {
  it("começa com Mês e Ordem de criação", async () => {
    const { month, sort } = await setup();
    expect(month).toBeChecked();
    expect(sort).toHaveValue("criacao");
  });

  it("escolher Semana guarda logo, sem botão", async () => {
    const { user, week } = await setup();
    await user.click(week);
    expect(await screen.findByText("Preferência guardada.")).toBeInTheDocument();
    expect(db.profiles[ANA].calendar_view).toBe("semana");
    expect(week).toBeChecked();
  });

  it("mudar a ordenação não estraga a outra preferência", async () => {
    const { user, week, sort } = await setup();
    await user.click(week);
    await screen.findByText("Preferência guardada.");
    await user.selectOptions(sort, "prazo");
    await screen.findAllByText("Preferência guardada.");
    expect(db.profiles[ANA]).toMatchObject({ calendar_view: "semana", task_sort: "prazo" });
  });

  it("se guardar falhar, volta à opção anterior e mostra o erro", async () => {
    db.failNext.profiles = true;
    const { user, month, week } = await setup();
    await user.click(week);
    expect(await screen.findByText("Não foi possível guardar a preferência.")).toBeInTheDocument();
    expect(month).toBeChecked();
    expect(db.profiles[ANA].calendar_view).toBe("mes");
  });
});
