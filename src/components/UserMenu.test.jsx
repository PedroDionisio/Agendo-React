import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import UserMenu from "./UserMenu";
import { db } from "../test/db";
import { renderWithProviders } from "../test/renderWithProviders";

async function setup() {
  const user = userEvent.setup();
  await renderWithProviders(<><UserMenu /><button>Fora do menu</button></>);
  const button = await screen.findByRole("button", { name: "Menu da conta: Ana Silva" });
  return { user, button };
}

describe("UserMenu", () => {
  it("começa fechado e anuncia que abre um menu", async () => {
    const { button } = await setup();
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("ao abrir mostra o nome, o email e as opções, com o foco na primeira", async () => {
    const { user, button } = await setup();
    await user.click(button);

    const menu = screen.getByRole("menu", { name: "Conta" });
    expect(menu).toHaveTextContent("ana@x.pt");
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Definições", "Terminar sessão"]);
    expect(screen.getByRole("menuitem", { name: "Definições" })).toHaveFocus();
  });

  it("setas, Home e End movem o foco e dão a volta", async () => {
    const { user, button } = await setup();
    await user.click(button);
    const [settings, logout] = screen.getAllByRole("menuitem");

    await user.keyboard("{ArrowDown}");
    expect(logout).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(settings).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(logout).toHaveFocus();
    await user.keyboard("{Home}");
    expect(settings).toHaveFocus();
    await user.keyboard("{End}");
    expect(logout).toHaveFocus();
  });

  it("Escape fecha e devolve o foco ao avatar", async () => {
    const { user, button } = await setup();
    await user.click(button);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it("clicar fora fecha", async () => {
    const { user, button } = await setup();
    await user.click(button);
    await user.click(screen.getByRole("button", { name: "Fora do menu" }));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("'Definições' abre a página das definições", async () => {
    const { user, button } = await setup();
    await user.click(button);
    await user.click(screen.getByRole("menuitem", { name: "Definições" }));
    expect(screen.getByTestId("pagina-atual")).toHaveTextContent("/definicoes");
  });

  it("'Terminar sessão' termina a sessão e vai para o login", async () => {
    const { user, button } = await setup();
    await user.click(button);
    await user.click(screen.getByRole("menuitem", { name: "Terminar sessão" }));
    expect(await screen.findByTestId("pagina-atual")).toHaveTextContent("/login");
    expect(db.calls).toContain("POST /auth/v1/logout");
  });
});
