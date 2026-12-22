import { describe, expect, it } from "vitest";
import { CNPJ_SALE_CATEGORY, cnpjSaleSchema, receivedWorkDate, automaticFiscalClass, fiscalCSV, fiscalSummary, type FiscalRow } from "./fiscal";

const make = (classification: FiscalRow["classification"], tipo: FiscalRow["tipo"], valor: number): FiscalRow => ({ id: `${classification}-${tipo}`, data: "2026-10-09", tipo, categoria: "Teste", descricao: "Teste", valor, origem: "fluxo_manual", classification });
describe("separação fiscal", () => {
  it("separa automaticamente rotas e despesas do trabalho no CNPJ", () => {
    for (const origem of ["lancamento", "recebimento", "abastecimento", "manutencao", "pnr", "perdidos"] as const) {
      expect(automaticFiscalClass({ ...make("cpf", "entrada", 150), origem })).toBe("cnpj");
    }
  });
  it("separa automaticamente contas, cartões, fluxo pessoal e Pix no CPF", () => {
    for (const origem of ["conta_fixa", "cartao", "fluxo_manual", "pix_recebido", "pix_enviado"] as const) {
      expect(automaticFiscalClass({ ...make("cnpj", "entrada", 80), origem })).toBe("cpf");
    }
  });
  it("mantém os totais CNPJ e CPF separados", () => {
    const rows = [make("cnpj", "entrada", 150), make("cnpj", "saida", 30), make("cpf", "entrada", 80)];
    expect(fiscalSummary(rows, "cnpj")).toEqual({ receitas: 150, despesas: 30, saldo: 120, count: 2 });
    expect(fiscalSummary(rows, "cpf").receitas).toBe(80);
  });
  it("exporta classificação, origem e valores e neutraliza fórmulas de planilha", () => {
    const csv = fiscalCSV([{ ...make("cpf", "entrada", 10.5), descricao: '=HYPERLINK("teste")' }]);
    expect(csv).toContain("CPF · Pessoal");
    expect(csv).toContain('"10,50"');
    expect(csv).toContain("'=HYPERLINK");
  });
});
 describe("fechamento recebido e vendas CNPJ", () => {
  it("não considera pendentes nem a data prevista de pagamento", () => {
    expect(receivedWorkDate({ status: "pendente", valor_recebido: 1000, data_recebimento: "2026-12-22" })).toBeNull();
    expect(receivedWorkDate({ status: "recebido", valor_recebido: 1000, data_recebimento: null })).toBeNull();
    expect(receivedWorkDate({ status: "recebido", valor_recebido: 0, data_recebimento: "2026-12-22" })).toBeNull();
    expect(receivedWorkDate({ status: "recebido", valor_recebido: 1000, data_recebimento: "2027-01-08" })).toBe("2027-01-08");
  });
  it("inclui venda avulsa apenas como entrada CNPJ sem alterar fluxo pessoal", () => {
    const sale = { ...make("cpf", "entrada", 250), categoria: CNPJ_SALE_CATEGORY };
    expect(automaticFiscalClass(sale)).toBe("cnpj");
    expect(automaticFiscalClass({ ...sale, tipo: "saida" })).toBe("cpf");
    const rows = [sale, make("cpf", "entrada", 80)].map(r => ({ ...r, classification: automaticFiscalClass(r) }));
    expect(fiscalSummary(rows, "cnpj").receitas).toBe(250);
    expect(fiscalSummary(rows, "cpf").receitas).toBe(80);
    expect(fiscalCSV(rows)).toContain('"CNPJ · MEI"');
  });
  it("exige valor positivo, data válida e descrição na venda", () => {
    const sale = { data: "2026-12-22", valor: 250.50, descricao: "Venda" };
    expect(cnpjSaleSchema.safeParse(sale).success).toBe(true);
    for (const patch of [{ valor: 0 }, { valor: -1 }, { valor: Infinity }, { data: "2026-02-30" }, { descricao: " " }]) {
      expect(cnpjSaleSchema.safeParse({ ...sale, ...patch }).success).toBe(false);
    }
  });
});
