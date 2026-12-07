import { describe, expect, it } from "vitest";
import { meiMessageSchema, officialMeiUrl, validMeiPremium } from "./contador-mei";

describe("Assistente MEI", () => {
  const now = Date.parse("2026-12-07T00:00:00Z");
  it("libera só Premium ou teste ativo e dentro da validade", () => {
    expect(validMeiPremium({ ativo: true, data_validade: "2026-12-10" }, now)).toBe(true);
    expect(validMeiPremium({ ativo: true, data_validade: "2026-12-01" }, now)).toBe(false);
    expect(validMeiPremium({ ativo: false, data_validade: "2027-01-01" }, now)).toBe(false);
    expect(validMeiPremium(null, now)).toBe(false);
  });
  it("aceita apenas fontes oficiais gov.br", () => {
    expect(officialMeiUrl("https://www.gov.br/empresas-e-negocios")).toBe(true);
    expect(officialMeiUrl("https://gov.br.golpe.com")).toBe(false);
    expect(officialMeiUrl("http://www.gov.br")).toBe(false);
  });
  it("exige que a última mensagem seja do entregador", () => {
    expect(meiMessageSchema.safeParse({ messages: [{ role: "assistant", content: "oi" }], year: 2026, includeFinancial: false }).success).toBe(false);
  });
});
