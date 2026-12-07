import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChangePasswordForm from "./ChangePasswordForm";
import { db } from "../../test/db";
import { renderWithProviders } from "../../test/renderWithProviders";

async function setup() {
  const user = userEvent.setup();
  await renderWithProviders(<ChangePasswordForm />);
  const current = await screen.findByLabelText("Palavra-passe atual");
  const fields = {
    current,
    next: screen.getByLabelText("Nova palavra-passe"),
    confirm: screen.getByLabelText("Confirmar nova palavra-passe"),
  };
  async function fill({ current: c = "", next: n = "", confirm: k = n }) {
    for (const [field, value] of [[fields.current, c], [fields.next, n], [fields.confirm, k]]) {
      await user.clear(field);
      if (value) await user.type(field, value);
    }
    await user.click(screen.getByRole("button", { name: "Alterar palavra-passe" }));
  }
  return { user, fields, fill };
}

describe("ChangePasswordForm", () => {
  it("altera a palavra-passe e limpa o formulário", async () => {
    const { fields, fill } = await setup();
    await fill({ current: "segredo123", next: "novasenha99" });

    expect(await screen.findByText("Palavra-passe alterada.")).toBeInTheDocument();
    expect(db.passwords["ana@x.pt"]).toBe("novasenha99");
    expect(fields.current).toHaveValue("");
    expect(fields.next).toHaveValue("");
  });

  it.each([
    [{ current: "", next: "novasenha99" }, "Escreve a palavra-passe atual."],
    [{ current: "segredo123", next: "curta12" }, "A palavra-passe tem de ter pelo menos 8 caracteres."],
    [{ current: "segredo123", next: "novasenha99", confirm: "novasenha98" }, "As palavras-passe não coincidem."],
    [{ current: "segredo123", next: "segredo123" }, "A nova palavra-passe tem de ser diferente da atual."],
  ])("recusa sem chamar o servidor: %o", async (values, message) => {
    const { fill } = await setup();
    const callsBefore = db.calls.length;
    await fill(values);

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(db.calls.slice(callsBefore)).toEqual([]);
  });

  it("palavra-passe atual errada: mostra erro e nada muda", async () => {
    const { fill } = await setup();
    await fill({ current: "errada123", next: "novasenha99" });

    expect(await screen.findByRole("alert")).toHaveTextContent("A palavra-passe atual está errada.");
    expect(db.passwords["ana@x.pt"]).toBeUndefined();
  });

  it("a dica do mínimo está ligada ao campo para o leitor de ecrã", async () => {
    const { fields } = await setup();
    expect(fields.next).toHaveAccessibleDescription("Mínimo de 8 caracteres.");
  });
});
