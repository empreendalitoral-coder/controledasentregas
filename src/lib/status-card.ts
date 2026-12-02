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

export type StatusCardPeriod = "semana" | "mes" | "ano" | "trajetoria";

export const STATUS_CARD_PERIODS: Record<
  StatusCardPeriod,
  { tab: string; title: string; heading: string; lane: string; within: string }
> = {
  semana: {
    tab: "Semana",
    title: "card da semana",
    heading: "STATUS DA SEMANA",
    lane: "MINHA SEMANA NA ESTRADA",
    within: "nesta semana",
  },
  mes: {
    tab: "Mês",
    title: "card do mês",
    heading: "STATUS DO MÊS",
    lane: "MEU MÊS NA ESTRADA",
    within: "neste mês",
  },
  ano: {
    tab: "Ano",
    title: "card do ano",
    heading: "STATUS DO ANO",
    lane: "MEU ANO NA ESTRADA",
    within: "neste ano",
  },
  trajetoria: {
    tab: "Trajetória",
    title: "card da trajetória",
    heading: "MINHA TRAJETÓRIA",
    lane: "TODA MINHA ESTRADA",
    within: "na trajetória",
  },
};

/** Full career card is unlocked only when the first worked day is more than one year ago. */
export function hasCareerOverOneYear(records: readonly Lancamento[], now = new Date()) {
  const first = records
    .filter((r) => r.trabalhou && (r.pacotes ?? 0) > 0)
    .reduce<string | null>((min, r) => (min === null || r.data < min ? r.data : min), null);
  if (!first) return false;
  const limit = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  return first < dateKey(limit);
}

function periodRange(period: StatusCardPeriod, records: readonly Lancamento[], now: Date) {
  const todayKey = dateKey(now);
  if (period === "semana") {
    const week = currentDeliveryWeek(now);
    return {
      startKey: week.startKey,
      endKey: week.endKey,
      todayKey,
      label: deliveryWeekLabel(week.start, week.end),
    };
  }
  if (period === "mes") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const label = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" })
      .format(start)
      .replace(" de ", " ")
      .toUpperCase();
    return { startKey: dateKey(start), endKey: dateKey(end), todayKey, label };
  }
  if (period === "ano") {
    return {
      startKey: `${now.getFullYear()}-01-01`,
      endKey: `${now.getFullYear()}-12-31`,
      todayKey,
      label: String(now.getFullYear()),
    };
  }
  const first = records
    .filter((r) => r.trabalhou && (r.pacotes ?? 0) > 0)
    .reduce((min, r) => (r.data < min ? r.data : min), todayKey);
  return { startKey: first, endKey: todayKey, todayKey, label: `DESDE ${first.slice(0, 4)}` };
}

export function statusCardMetrics(
  records: readonly Lancamento[],
  now = new Date(),
  period: StatusCardPeriod = "semana",
) {
  const week = periodRange(period, records, now);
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
    periodLabel: week.label,
    period,
    copy: STATUS_CARD_PERIODS[period],
    week,
  };
}

export function statusCardCaption(period: string, link: string, title = "card da semana") {
  return `Meu ${title} no Entrega Pro • ${period}\nCrie o seu e acompanhe suas entregas:\n${link}`;
}
