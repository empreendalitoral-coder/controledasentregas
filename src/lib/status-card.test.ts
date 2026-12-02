import { describe, expect, it } from "vitest";
import {
  currentDeliveryWeek,
  deliveryRank,
  hasCareerOverOneYear,
  statusCardMetrics,
} from "./status-card";

const record = (data: string, pacotes: number, insucessos = 0, trabalhou = true) => ({
  id: data,
  data,
  trabalhou,
  pacotes,
  insucessos,
});
const tuesday = new Date(2026, 11, 1, 12);

describe("weekly status card", () => {
  it("starts on Monday and ends on Sunday", () => {
    const week = currentDeliveryWeek(tuesday);
    expect(week.startKey).toBe("2026-11-30");
    expect(week.endKey).toBe("2026-12-06");
  });

  it("counts successful deliveries and the success rate without money", () => {
    const result = statusCardMetrics(
      [
        record("2026-11-30", 100, 2),
        record("2026-12-01", 50, 1),
        record("2026-11-29", 999, 0),
        record("2026-12-02", 999, 0),
      ],
      tuesday,
    );
    expect(result).toMatchObject({
      packages: 150,
      failures: 3,
      delivered: 147,
      deliveredLabel: "147",
      rateLabel: "98,0%",
      overallLabel: "98",
    });
    expect(result).not.toHaveProperty("lucro");
  });

  it("ignores days off and caps failures at the packages loaded", () => {
    const result = statusCardMetrics(
      [record("2026-11-30", 10, 20), record("2026-12-01", 1000, 0, false)],
      tuesday,
    );
    expect(result).toMatchObject({
      packages: 10,
      failures: 10,
      delivered: 0,
      rateLabel: "0,0%",
      days: 1,
    });
  });

  it("has no success rate without packages", () => {
    expect(statusCardMetrics([], tuesday)).toMatchObject({
      delivered: 0,
      rate: null,
      rateLabel: "—",
      overallLabel: "—",
    });
  });
});

describe("delivery ranks", () => {
  it.each([
    [0, "Em movimento"],
    [99, "Em movimento"],
    [100, "Rota Pro"],
    [500, "Elite da rota"],
    [1000, "Mestre da entrega"],
    [5000, "Lenda da estrada"],
  ])("uses total successful deliveries: %i", (delivered, expected) => {
    expect(deliveryRank(delivered)).toBe(expected);
  });
});

describe("status card periods", () => {
  const now = new Date(2026, 11, 1, 12);
  const records = [
    record("2024-06-10", 100, 0),
    record("2026-03-05", 40, 0),
    record("2026-12-01", 10, 1),
  ];
  it("month counts only the current month", () => {
    expect(statusCardMetrics(records, now, "mes").packages).toBe(10);
  });
  it("year counts only the current year", () => {
    expect(statusCardMetrics(records, now, "ano").packages).toBe(50);
  });
  it("career counts everything", () => {
    expect(statusCardMetrics(records, now, "trajetoria").packages).toBe(150);
  });
  it("career unlocks only after more than one year", () => {
    expect(hasCareerOverOneYear(records, now)).toBe(true);
    expect(hasCareerOverOneYear([record("2026-01-01", 5)], now)).toBe(false);
  });
});
