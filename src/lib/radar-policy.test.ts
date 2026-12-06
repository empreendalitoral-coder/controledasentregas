import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// As regras de quem pode votar e apagar um aviso do Radar vivem no banco.
// Estes testes conferem a definição final dessas regras, escrita nas migrations.

const DIR = join(process.cwd(), "drizzle", "migrations");

const allSql = readdirSync(DIR)
  .filter((f) => /^\d{4}_.*\.sql$/.test(f))
  .sort()
  .map((f) => readFileSync(join(DIR, f), "utf8"))
  .join("\n");

// Última definição vence: uma migration posterior pode recriar a mesma regra.
function ultimaDefinicao(marca: RegExp) {
  const blocos = [...allSql.matchAll(new RegExp(marca.source, "gms"))];
  return blocos.length ? blocos[blocos.length - 1][0] : "";
}

describe("votação do Radar da Estrada", () => {
  const votar = ultimaDefinicao(/CREATE POLICY "Votar"[\s\S]*?;/);

  it("existe a regra que permite ao motorista votar", () => {
    expect(votar).not.toBe("");
    expect(votar).toContain("FOR INSERT TO authenticated");
  });

  it("só deixa votar com o voto próprio", () => {
    expect(votar.toLowerCase()).toContain("user_id = (select auth.uid())");
  });

  it("confere se o aviso ainda está no ar por função própria, sem ler a tabela de avisos", () => {
    // Ler public.radar_alertas dentro da política sempre falha: o motorista não
    // tem permissão de SELECT nessa tabela, então o voto seria recusado.
    expect(votar).toContain("radar_alerta_ativo(");
    expect(votar).not.toMatch(/FROM\s+(public\.)?radar_alertas/);
  });

  it("mantém a checagem de aviso ativo como função segura para o motorista", () => {
    const ativo = ultimaDefinicao(/CREATE OR REPLACE FUNCTION public\.radar_alerta_ativo[\s\S]*?\n\$\$;/);
    expect(ativo).toContain("SECURITY DEFINER");
    expect(allSql).toMatch(/REVOKE EXECUTE ON FUNCTION public\.radar_alerta_ativo\(uuid\) FROM public, anon;/);
  });
});

describe("exclusão de aviso do Radar da Estrada", () => {
  const apagar = ultimaDefinicao(/CREATE OR REPLACE FUNCTION public\.apagar_radar_alerta[\s\S]*?\n\$\$;/);

  it("só apaga o aviso de quem enviou", () => {
    expect(apagar).not.toBe("");
    expect(apagar).toMatch(/author_id\s*=\s*auth\.uid\(\)/);
  });

  it("usa função com privilégio próprio, porque o motorista não lê a tabela de avisos", () => {
    expect(apagar).toContain("SECURITY DEFINER");
  });

  it("não deixa a função aberta para quem não está logado", () => {
    expect(allSql).toMatch(/REVOKE EXECUTE ON FUNCTION public\.apagar_radar_alerta\(uuid\) FROM public, anon;/);
  });
});
