import { describe, expect, it } from "vitest";
import { makeTask } from "../test/factories";
import { getDayStatus, tasksOnDay } from "./calendarStatus";

describe("getDayStatus", () => {
  it("um dia só com tarefas concluídas não tem pendentes (fica verde)", () => {
    const status = getDayStatus([makeTask({ startDate: "2026-12-07", endDate: "2026-12-07", isCompleted: true })]);
    expect(status["2026-12-07"]).toEqual({ pending: 0, completed: 1, priority: 0 });
  });

  it("uma tarefa de vários dias marca todos os dias", () => {
    const status = getDayStatus([makeTask({ startDate: "2026-12-30", endDate: "2027-01-01" })]);
    expect(Object.keys(status)).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
  });

  it("mistura de concluídas e pendentes no mesmo dia", () => {
    const status = getDayStatus([
      makeTask({ startDate: "2026-12-07", endDate: "2026-12-07" }),
      makeTask({ startDate: "2026-12-07", endDate: "2026-12-07", isCompleted: true }),
    ]);
    expect(status["2026-12-07"]).toMatchObject({ pending: 1, completed: 1 });
  });

  it("uma prioritária já concluída não marca o dia com estrela", () => {
    const status = getDayStatus([
      makeTask({ startDate: "2026-12-07", endDate: "2026-12-07", isPriority: true, isCompleted: true }),
    ]);
    expect(status["2026-12-07"].priority).toBe(0);
  });
});

describe("tasksOnDay", () => {
  it("devolve as tarefas que estão a decorrer nesse dia", () => {
    const longa = makeTask({ title: "Longa", startDate: "2026-12-01", endDate: "2026-12-10" });
    const outra = makeTask({ title: "Outra", startDate: "2026-12-11", endDate: "2026-12-11" });
    expect(tasksOnDay([longa, outra], "2026-12-07")).toEqual([longa]);
  });
});
