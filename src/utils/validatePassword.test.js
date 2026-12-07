import { describe, expect, it } from "vitest";
import { MIN_PASSWORD_LENGTH, validatePassword } from "./validatePassword";

describe("validatePassword", () => {
  it(`aceita uma palavra-passe com exatamente ${MIN_PASSWORD_LENGTH} caracteres`, () => {
    expect(validatePassword("abcd1234", "abcd1234")).toBe("");
  });

  it(`recusa uma palavra-passe com ${MIN_PASSWORD_LENGTH - 1} caracteres`, () => {
    expect(validatePassword("abc1234", "abc1234")).toBe(
      "A palavra-passe tem de ter pelo menos 8 caracteres.",
    );
  });

  it("recusa uma palavra-passe vazia", () => {
    expect(validatePassword("", "")).toBe("A palavra-passe tem de ter pelo menos 8 caracteres.");
  });

  it("recusa quando a confirmação é diferente", () => {
    expect(validatePassword("abcd1234", "abcd1235")).toBe("As palavras-passe não coincidem.");
  });

  it("verifica o tamanho antes da confirmação", () => {
    expect(validatePassword("curta", "outra")).toBe(
      "A palavra-passe tem de ter pelo menos 8 caracteres.",
    );
  });
});
