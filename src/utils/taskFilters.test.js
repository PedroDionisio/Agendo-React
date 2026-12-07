import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { makeTask } from "../test/factories";
import { matchesDeadline, NEXT_DAYS } from "./taskFilters";

const today = "2026-12-07";
const on = (startDate, endDate = startDate, extra = {}) => makeTask({ startDate, endDate, ...extra });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 7, 10, 0));
});
afterEach(() => vi.useRealTimers());

describe("matchesDeadline", () => {
  it("'Hoje' inclui tarefas de hoje", () => {
    expect(matchesDeadline(on(today), "hoje", today)).toBe(true);
  });

  it("'Hoje' inclui uma tarefa de vários dias que está a decorrer", () => {
    expect(matchesDeadline(on("2026-12-01", "2026-12-10"), "hoje", today)).toBe(true);
  });

  it(`'Próximos ${NEXT_DAYS} dias': o 7.º dia entra e o 8.º não`, () => {
    expect(matchesDeadline(on("2026-12-13"), "proximos", today)).toBe(true);
    expect(matchesDeadline(on("2026-12-14"), "proximos", today)).toBe(false);
  });

  it("'Próximos 7 dias' inclui uma tarefa que começou antes e ainda não acabou", () => {
    expect(matchesDeadline(on("2026-11-30", "2026-12-08"), "proximos", today)).toBe(true);
  });

  it("'Atrasadas' só tem pendentes com o prazo já passado", () => {
    expect(matchesDeadline(on("2026-12-06"), "atrasadas", today)).toBe(true);
    expect(matchesDeadline(on("2026-12-06", "2026-12-06", { isCompleted: true }), "atrasadas", today)).toBe(false);
    expect(matchesDeadline(on(today), "atrasadas", today)).toBe(false);
  });

  it("'Qualquer prazo' inclui tudo", () => {
    expect(matchesDeadline(on("2020-01-01"), "qualquer", today)).toBe(true);
  });
});
