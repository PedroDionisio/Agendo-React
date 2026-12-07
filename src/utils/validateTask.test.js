import { describe, expect, it } from "vitest";
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH, validateTask } from "./validateTask";

const valid = {
  title: "Preparar apresentação",
  description: "",
  startDate: "2026-12-10",
  endDate: "2026-12-12",
  tagIds: ["tag-pessoal"],
};

describe("validateTask", () => {
  describe("casos simples", () => {
    it("aceita uma tarefa válida", () => {
      expect(validateTask(valid)).toBe("");
    });

    it("recusa título vazio", () => {
      expect(validateTask({ ...valid, title: "" })).toBe("Escreve um título para a tarefa.");
    });

    it("recusa tarefa sem área", () => {
      expect(validateTask({ ...valid, tagIds: [] })).toBe("Escolhe pelo menos uma área.");
    });

    it("recusa tarefa sem datas", () => {
      expect(validateTask({ ...valid, startDate: "" })).toBe("Escolhe a data de início e de fim.");
    });
  });

  describe("limites e casos difíceis", () => {
    it(`aceita um título com exatamente ${MAX_TITLE_LENGTH} caracteres`, () => {
      expect(validateTask({ ...valid, title: "a".repeat(MAX_TITLE_LENGTH) })).toBe("");
    });

    it(`recusa um título com ${MAX_TITLE_LENGTH + 1} caracteres`, () => {
      expect(validateTask({ ...valid, title: "a".repeat(MAX_TITLE_LENGTH + 1) })).toBe(
        "O título não pode ter mais de 255 caracteres.",
      );
    });

    it(`aceita uma descrição com exatamente ${MAX_DESCRIPTION_LENGTH} caracteres`, () => {
      expect(validateTask({ ...valid, description: "d".repeat(MAX_DESCRIPTION_LENGTH) })).toBe("");
    });

    it(`recusa uma descrição com ${MAX_DESCRIPTION_LENGTH + 1} caracteres`, () => {
      expect(validateTask({ ...valid, description: "d".repeat(MAX_DESCRIPTION_LENGTH + 1) })).toBe(
        "A descrição não pode ter mais de 5000 caracteres.",
      );
    });

    it("recusa um título só com espaços", () => {
      expect(validateTask({ ...valid, title: "     " })).toBe("Escreve um título para a tarefa.");
    });

    it("não conta os espaços à volta para o limite", () => {
      expect(validateTask({ ...valid, title: `  ${"a".repeat(MAX_TITLE_LENGTH)}  ` })).toBe("");
    });

    it("recusa fim antes do início", () => {
      expect(validateTask({ ...valid, startDate: "2026-12-12", endDate: "2026-12-10" })).toBe(
        "A data de fim não pode ser antes do início.",
      );
    });

    it("aceita uma tarefa de um só dia (início igual ao fim)", () => {
      expect(validateTask({ ...valid, startDate: "2026-12-10", endDate: "2026-12-10" })).toBe("");
    });

    it("compara datas que mudam de ano", () => {
      expect(validateTask({ ...valid, startDate: "2026-12-30", endDate: "2027-01-02" })).toBe("");
    });
  });
});
