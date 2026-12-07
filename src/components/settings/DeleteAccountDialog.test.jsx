import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DeleteAccountDialog from "./DeleteAccountDialog";
import { ANA, db } from "../../test/db";
import { addTask } from "../../test/factories";
import { renderWithProviders } from "../../test/renderWithProviders";

async function setup() {
  const user = userEvent.setup();
  const onClose = vi.fn();
  addTask({ title: "Tarefa da Ana" });
  addTask({ title: "Tarefa do Bruno", user_id: "22222222-2222-2222-2222-222222222222" });
  await renderWithProviders(<DeleteAccountDialog isOpen onClose={onClose} />);
  const email = await screen.findByLabelText(/Para confirmar/);
  const confirm = screen.getByRole("button", { name: "Apagar conta definitivamente", hidden: true });
  return { user, onClose, email, confirm };
}

describe("DeleteAccountDialog", () => {
  it("o botão final começa desativado", async () => {
    const { confirm } = await setup();
    expect(confirm).toBeDisabled();
  });

  it("um email incompleto não ativa o botão", async () => {
    const { user, email, confirm } = await setup();
    await user.type(email, "ana@x.p");
    expect(confirm).toBeDisabled();
  });

  it("o email certo ativa o botão, mesmo com maiúsculas", async () => {
    const { user, email, confirm } = await setup();
    await user.type(email, "ANA@X.PT");
    expect(confirm).toBeEnabled();
  });

  it("cancelar fecha e limpa o que foi escrito", async () => {
    const { user, email, onClose } = await setup();
    await user.type(email, "ana@x.pt");
    await user.click(screen.getByRole("button", { name: "Cancelar", hidden: true }));
    expect(onClose).toHaveBeenCalled();
    expect(email).toHaveValue("");
  });

  it("apaga a foto, depois a conta, e vai para o login", async () => {
    db.files[`${ANA}/avatar`] = { bytes: "x", type: "image/webp" };
    const { user, email, confirm } = await setup();
    await user.type(email, "ana@x.pt");
    await user.click(confirm);

    expect(await screen.findByText("A tua conta foi apagada.")).toBeInTheDocument();
    expect(db.files[`${ANA}/avatar`]).toBeUndefined();
    expect(db.deletedUsers).toContain("ana@x.pt");
    expect(db.tasks.map((t) => t.title)).toEqual(["Tarefa do Bruno"]);
    expect(screen.getByTestId("pagina-atual")).toHaveTextContent("/login");
  });

  it("se falhar a remoção da foto, a conta não é apagada e o erro aparece", async () => {
    db.failNext.storage = true;
    const { user, email, confirm } = await setup();
    await user.type(email, "ana@x.pt");
    await user.click(confirm);

    expect(await screen.findByText("Não foi possível remover a foto.")).toBeInTheDocument();
    expect(db.deletedUsers).toEqual([]);
    expect(db.calls).not.toContain("POST /rest/v1/rpc/delete_account");
    expect(confirm).toBeEnabled();
  });
});
