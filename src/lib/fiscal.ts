import type { UnifiedRow } from "./financeiro-aggregate";
import { z } from "zod";

export const CNPJ_SALE_CATEGORY = "Vendas avulsas CNPJ";
export const cnpjSaleSchema = z.object({
  data: z.iso.date(),
  valor: z.number().finite().positive("Informe um valor maior que zero.").max(999999999.99),
  descricao: z.string().trim().min(1, "Informe a descrição da venda.").max(150),
});

export function receivedWorkDate(receipt: { status: string | null; data_recebimento: string | null; valor_recebido: number | null }) {
  return receipt.status === "recebido" && receipt.valor_recebido != null && receipt.valor_recebido > 0 && receipt.data_recebimento
    ? receipt.data_recebimento : null;
}

export const fiscalLabels = {
  cnpj: "CNPJ · MEI",
  cpf: "CPF · Pessoal",
} as const;
export type FiscalClass = keyof typeof fiscalLabels;
export type FiscalRow = UnifiedRow & { classification: FiscalClass };

export function automaticFiscalClass(row: UnifiedRow): FiscalClass {
  if (row.origem === "fluxo_manual" && row.tipo === "entrada" && row.categoria === CNPJ_SALE_CATEGORY) return "cnpj";
  switch (row.origem) {
    case "pix_recebido":
    case "pix_enviado":
    case "conta_fixa":
    case "cartao":
    case "fluxo_manual":
      return "cpf";
    default:
      return "cnpj";
  }
}

export function fiscalSummary(rows: FiscalRow[], classification: FiscalClass) {
  const selected = rows.filter((row) => row.classification === classification);
  const receitas = selected.filter((row) => row.tipo === "entrada").reduce((sum, row) => sum + row.valor, 0);
  const despesas = selected.filter((row) => row.tipo === "saida").reduce((sum, row) => sum + row.valor, 0);
  return { receitas, despesas, saldo: receitas - despesas, count: selected.length };
}

export function fiscalCSV(rows: FiscalRow[]) {
  const quote = (value: string) => `"${value.replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""')}"`;
  return "\uFEFF" + [
    ["Data", "Classificação", "Tipo", "Categoria", "Descrição", "Valor (R$)", "Origem"],
    ...rows.map((row) => [row.data, fiscalLabels[row.classification], row.tipo === "entrada" ? "Receita" : "Despesa", row.categoria, row.descricao, row.valor.toFixed(2).replace(".", ","), row.origem]),
  ].map((row) => row.map(quote).join(";")).join("\r\n");
}