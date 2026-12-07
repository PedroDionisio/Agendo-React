import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MyAreas from "./MyAreas";
import { ANA, db } from "../test/db";
import { addTag } from "../test/factories";
import { renderWithProviders } from "../test/renderWithProviders";

async function setup() {
  const user = userEvent.setup();
  await renderWithProviders(<MyAreas />);
  await screen.findByRole("heading", { name: "As minhas áreas" });
  await screen.findByText("Pessoal");
  return user;
}

async function createArea(user, name) {
  await user.click(screen.getByRole("button", { name: "Nova área" }));
  await user.type(screen.getByLabelText("Nome da nova área"), name);
  await user.click(screen.getByRole("button", { name: "Guardar área" }));
}

describe("MyAreas", () => {
  it("cria uma área nova", async () => {
    const user = await setup();
    await createArea(user, "Ginásio");
    expect(await screen.findByText("Área criada.")).toBeInTheDocument();
    expect(db.tags.some((tag) => tag.name === "Ginásio" && tag.user_id === ANA)).toBe(true);
  });

  it("não deixa criar uma área sem nome", async () => {
    const user = await setup();
    await user.click(screen.getByRole("button", { name: "Nova área" }));
    await user.click(screen.getByRole("button", { name: "Guardar área" }));
    expect(await screen.findByText("Escreve um nome para a área.")).toBeInTheDocument();
  });

  it("recusa um nome repetido, mesmo com outras maiúsculas", async () => {
    const user = await setup();
    await createArea(user, "PESSOAL");
    expect(await screen.findByText("Já existe uma área com esse nome.")).toBeInTheDocument();
  });

  it("área 51: mostra a mensagem do limite (as arquivadas também contam)", async () => {
    for (let i = 0; i < 50; i++) addTag({ name: `Área ${i}`, archived_at: i < 5 ? "2026-11-01T10:00:00Z" : null });
    const user = await setup();
    await createArea(user, "A mais");
    expect(
      await screen.findByText(
        "Chegaste ao limite de 50 áreas. Apaga as áreas arquivadas que já não usas para criar novas.",
      ),
    ).toBeInTheDocument();
    expect(db.tags.filter((tag) => tag.user_id === ANA)).toHaveLength(50);
  });

  it("as áreas Pessoal e Trabalho não têm botões de editar nem apagar", async () => {
    await setup();
    const pessoal = screen.getByText("Pessoal").closest("li");
    expect(within(pessoal).getByText("Da app")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar Pessoal" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Apagar Trabalho" })).not.toBeInTheDocument();
  });
});
