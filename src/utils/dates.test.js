import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addDaysISO,
  eachDayISO,
  formatDateRange,
  isOnDay,
  isOverdue,
  overlapsRange,
  todayISO,
} from "./dates";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 7, 10, 0));
});

afterEach(() => vi.useRealTimers());

describe("isOverdue", () => {
  it("uma tarefa de hoje não está atrasada", () => {
    expect(isOverdue({ isCompleted: false, endDate: "2026-12-07" })).toBe(false);
  });

  it("uma tarefa pendente de ontem está atrasada", () => {
    expect(isOverdue({ isCompleted: false, endDate: "2026-12-06" })).toBe(true);
  });

  it("uma tarefa de ontem já concluída não conta como atrasada", () => {
    expect(isOverdue({ isCompleted: true, endDate: "2026-12-06" })).toBe(false);
  });

  it("logo a seguir à meia-noite, a tarefa de ontem passa a atrasada", () => {
    vi.setSystemTime(new Date(2026, 11, 8, 0, 1));
    expect(isOverdue({ isCompleted: false, endDate: "2026-12-07" })).toBe(true);
  });

  it("usa o dia que recebe em vez do relógio, quando lhe é passado", () => {
    const task = { isCompleted: false, endDate: "2026-12-07" };
    expect(isOverdue(task, "2026-12-07")).toBe(false);
    expect(isOverdue(task, "2026-12-08")).toBe(true);
  });
});

describe("eachDayISO", () => {
  it("devolve um só dia quando início e fim são iguais", () => {
    expect(eachDayISO("2026-12-07", "2026-12-07")).toEqual(["2026-12-07"]);
  });

  it("atravessa a passagem de ano", () => {
    expect(eachDayISO("2026-12-30", "2027-01-02")).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
  });

  it("inclui o 29 de fevereiro em ano bissexto", () => {
    expect(eachDayISO("2028-02-28", "2028-03-01")).toEqual(["2028-02-28", "2028-02-29", "2028-03-01"]);
  });

  it("não inventa o 29 de fevereiro em ano comum", () => {
    expect(eachDayISO("2027-02-28", "2027-03-01")).toEqual(["2027-02-28", "2027-03-01"]);
  });

  it("não se engana na mudança para a hora de inverno (25 out 2026)", () => {
    expect(eachDayISO("2026-10-24", "2026-10-26")).toHaveLength(3);
  });
});

describe("addDaysISO e todayISO", () => {
  it("hoje é a data fixada no teste", () => {
    expect(todayISO()).toBe("2026-12-07");
  });

  it("soma dias atravessando o fim do mês", () => {
    expect(addDaysISO("2026-11-28", 5)).toBe("2026-12-03");
  });

  it("subtrai dias", () => {
    expect(addDaysISO("2026-01-02", -3)).toBe("2025-12-30");
  });
});

describe("isOnDay e overlapsRange", () => {
  const task = { startDate: "2026-12-05", endDate: "2026-12-09" };

  it("uma tarefa de vários dias aparece em todos os dias do intervalo", () => {
    expect(["2026-12-05", "2026-12-07", "2026-12-09"].every((day) => isOnDay(task, day))).toBe(true);
  });

  it("não aparece no dia antes nem no dia depois", () => {
    expect(isOnDay(task, "2026-12-04")).toBe(false);
    expect(isOnDay(task, "2026-12-10")).toBe(false);
  });

  it("conta como dentro de um intervalo se só tocar na ponta", () => {
    expect(overlapsRange(task, "2026-12-09", "2026-12-15")).toBe(true);
    expect(overlapsRange(task, "2026-12-10", "2026-12-15")).toBe(false);
  });

  it("uma tarefa sem datas nunca aparece", () => {
    expect(isOnDay({ startDate: null, endDate: null }, "2026-12-07")).toBe(false);
  });
});

describe("formatDateRange", () => {
  it("um dia mostra só uma data", () => {
    expect(formatDateRange("2026-12-07", "2026-12-07")).toBe("07/12/2026");
  });

  it("no mesmo ano não repete o ano", () => {
    expect(formatDateRange("2026-12-07", "2026-12-09")).toBe("07/12 – 09/12/2026");
  });

  it("entre anos diferentes mostra os dois anos", () => {
    expect(formatDateRange("2026-12-30", "2027-01-02")).toBe("30/12/2026 – 02/01/2027");
  });
});
