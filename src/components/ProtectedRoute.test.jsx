import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../test/renderWithProviders";

describe("ProtectedRoute", () => {
  it("com sessão mostra a página", async () => {
    await renderWithProviders(<p>Conteúdo privado</p>, { route: "/tarefas", path: "/tarefas" });
    expect(await screen.findByText("Conteúdo privado")).toBeInTheDocument();
  });

  it("sem sessão vai para o login e não mostra nada privado", async () => {
    await renderWithProviders(<p>Conteúdo privado</p>, { route: "/tarefas", path: "/tarefas", user: null });
    expect(await screen.findByTestId("pagina-atual")).toHaveTextContent("/login");
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
  });
});
