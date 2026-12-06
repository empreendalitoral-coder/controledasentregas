import { z } from "zod";

export const meiMessageSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(6000) })).min(1).max(20),
  year: z.number().int().min(2000).max(2100),
  includeFinancial: z.boolean(),
}).refine((input) => input.messages.at(-1)?.role === "user", "Envie uma pergunta.");

export type MeiInput = z.infer<typeof meiMessageSchema>;
export type MeiSource = { title: string; url: string };
export type MeiResult = { answer: string; sources: MeiSource[]; financial: MeiFinancial | null };
export type MeiFinancial = { year: number; revenue: number; operatingExpenses: number; receiptExpensesSeparate: number; records: number };

export function validMeiPremium(plan: { ativo: boolean; data_validade: string } | null, now = Date.now()) {
  const expiry = plan ? Date.parse(plan.data_validade) : NaN;
  return Boolean(plan?.ativo && Number.isFinite(expiry) && expiry >= now);
}

export function officialMeiUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password &&
      (parsed.hostname === "gov.br" || parsed.hostname.endsWith(".gov.br"));
  } catch { return false; }
}