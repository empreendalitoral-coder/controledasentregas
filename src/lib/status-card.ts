import { NUM, fmtTaxa, taxaEntrega } from "@/lib/calc";
import { deliveryAchievements } from "@/lib/delivery-achievements";
import type { Lancamento } from "@/lib/store";

export const DELIVERY_RANKS = [
  { minimum: 5000, name: "Lenda da estrada" },
  { minimum: 1000, name: "Mestre da entrega" },
  { minimum: 500, name: "Elite da rota" },
  { minimum: 100, name: "Rota Pro" },
  { minimum: 0, name: "Em movimento" },
] as const;

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function currentDeliveryWeek(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return { start, end, startKey: dateKey(start), endKey: dateKey(end), todayKey: dateKey(now) };
}

export function deliveryRank(delivered: number) {
  return (
    DELIVERY_RANKS.find((rank) => delivered >= rank.minimum)?.name ??
    DELIVERY_RANKS[DELIVERY_RANKS.length - 1].name
  );
}

export function deliveryWeekLabel(start: Date, end: Date) {
  const dayMonth = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
  return `${dayMonth.format(start)} – ${dayMonth.format(end)}`.replaceAll(".", "").toUpperCase();
}

export function statusCardMetrics(records: readonly Lancamento[], now = new Date()) {
  const week = currentDeliveryWeek(now);
  const current = records.filter(
    (record) =>
      record.trabalhou &&
      record.data >= week.startKey &&
      record.data <= week.endKey &&
      record.data <= week.todayKey,
  );
  const totals = current.reduce(
    (result, record) => {
      const packages = Math.max(0, record.pacotes ?? 0);
      const failures = Math.min(Math.max(0, record.insucessos ?? 0), packages);
      result.packages += packages;
      result.failures += failures;
      if (packages > 0) result.days += 1;
      return result;
    },
    { packages: 0, failures: 0, days: 0 },
  );
  const delivered = totals.packages - totals.failures;
  const totalDelivered = deliveryAchievements(records).delivered;
  const rate = taxaEntrega(totals.packages, totals.failures);
  return {
    ...totals,
    delivered,
    totalDelivered,
    rate,
    deliveredLabel: NUM(delivered),
    packagesLabel: NUM(totals.packages),
    failuresLabel: NUM(totals.failures),
    totalDeliveredLabel: NUM(totalDelivered),
    rateLabel: fmtTaxa(rate),
    overallLabel: rate === null ? "—" : String(Math.round(rate)),
    rank: deliveryRank(totalDelivered),
    periodLabel: deliveryWeekLabel(week.start, week.end),
    week,
  };
}

export function statusCardCaption(period: string, link: string) {
  return `Meu card da semana no Entrega Pro • ${period}\nCrie o seu e acompanhe suas entregas:\n${link}`;
}
