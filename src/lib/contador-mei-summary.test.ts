import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { meiFinancialSummary } from "./contador-mei.server";
import { CNPJ_SALE_CATEGORY } from "./fiscal";

type Row = Record<string, string | number | null>;
function clientFor(tables: Record<string, Row[]>) {
  return { from(table: string) {
    let rows = tables[table] ?? [];
    const query = {
      select: () => query,
      eq: (key: string, value: string) => { rows = rows.filter(r => r[key] === value); return query; },
      gte: (key: string, value: string) => { rows = rows.filter(r => r[key] != null && String(r[key]) >= value); return query; },
      lte: (key: string, value: string) => { rows = rows.filter(r => r[key] != null && String(r[key]) <= value); return query; },
      order: () => query,
      range: (start: number, end: number) => Promise.resolve({ data: rows.slice(start, end + 1), error: null }),
    };
    return query;
  } } as unknown as SupabaseClient<Database>;
}
const owned = (r: Row): Row => ({ user_id: "owner", ...r });
describe("resumo MEI pelo recebido", () => {
  it("exclui diárias e pendências de dezembro e conta o pagamento só no próximo ano", async () => {
    const client = clientFor({
      lancamentos: [owned({ id: "day", data: "2026-12-22", valor_dia: 1000, valor_abastecimento: 50, valor_pnr: 0, valor_perdidos: 0 })],
      recebimentos: [owned({ id: "paid", status: "recebido", data_recebimento: "2027-01-08", valor_recebido: 1000 }), owned({ id: "pending", status: "pendente", data_recebimento: "2026-12-22", valor_recebido: 800 })],
    });
    const current = await meiFinancialSummary(client, "owner", 2026);
    expect(current.revenue).toBe(0);
    expect(current.operatingExpenses).toBe(50);
    expect((await meiFinancialSummary(client, "owner", 2027)).revenue).toBe(1000);
  });
  it("soma apenas as vendas CNPJ recebidas do titular, mantendo notas separadas", async () => {
    const client = clientFor({
      recebimentos: [owned({ id: "paid", status: "recebido", data_recebimento: "2026-12-22", valor_recebido: 1000 })],
      fluxo_caixa: [owned({ id: "sale", data: "2026-12-22", valor: 250, tipo: "entrada", categoria: CNPJ_SALE_CATEGORY }), owned({ id: "personal", data: "2026-12-22", valor: 90, tipo: "entrada", categoria: "Outros" }), { user_id: "other", id: "other-sale", data: "2026-12-22", valor: 500, tipo: "entrada", categoria: CNPJ_SALE_CATEGORY }],
      despesas_notas: [owned({ id: "note", data: "2026-12-22", valor: 30 })],
    });
    expect(await meiFinancialSummary(client, "owner", 2026)).toEqual({ year: 2026, revenue: 1250, operatingExpenses: 0, receiptExpensesSeparate: 30, records: 2 });
  });
});
