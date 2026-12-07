import { describe, expect, it, vi } from "vitest";
import { prepareAvatar } from "./avatarImage";

const MB = 1024 * 1024;
const file = (size, type) => new File([new Uint8Array(size)], "foto", { type });

describe("prepareAvatar (validação antes de enviar)", () => {
  it("recusa um GIF", async () => {
    await expect(prepareAvatar(file(10, "image/gif"))).rejects.toThrow("Escolhe uma imagem JPG, PNG ou WebP.");
  });

  it("recusa um ficheiro que não é imagem", async () => {
    await expect(prepareAvatar(file(10, "application/pdf"))).rejects.toThrow("Escolhe uma imagem JPG, PNG ou WebP.");
  });

  it("recusa uma imagem com 5 MB + 1 byte", async () => {
    await expect(prepareAvatar(file(5 * MB + 1, "image/jpeg"))).rejects.toThrow(
      "A imagem tem mais de 5 MB. Escolhe uma mais pequena.",
    );
  });

  it("aceita uma imagem com exatamente 5 MB (passa à leitura)", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("imagem inválida")));
    await expect(prepareAvatar(file(5 * MB, "image/jpeg"))).rejects.toThrow(
      "Não foi possível ler esta imagem. Experimenta outra.",
    );
    expect(createImageBitmap).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
