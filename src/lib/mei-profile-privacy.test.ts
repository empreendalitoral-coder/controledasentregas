import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "drizzle", "migrations");
const sql = readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
  .map((f) => readFileSync(join(dir, f), "utf8")).join("\n");

describe("privacidade dos dados MEI", () => {
  it("permite ler e editar somente os dados do próprio usuário autenticado", () => {
    const policies = [...sql.matchAll(/CREATE POLICY[^;]+ON public\.mei_perfil[^;]+;/g)];
    const owner = policies.find((p) => p[0].includes('"Dono gerencia perfil MEI"'))?.[0] ?? "";
    expect(owner).toContain("FOR ALL TO authenticated");
    expect(owner).toContain("USING (user_id = (select auth.uid()))");
    expect(owner).toContain("WITH CHECK (user_id = (select auth.uid()))");
    expect(policies.filter((p) => !p[0].includes("AS RESTRICTIVE"))).toHaveLength(1);
    expect(sql).not.toMatch(/ALTER TABLE public\.mei_perfil DISABLE ROW LEVEL SECURITY/i);
  });

  it("mantém Premium obrigatório também no acesso aos dados privados", () => {
    expect(sql).toMatch(/ON public\.mei_perfil AS RESTRICTIVE FOR ALL TO authenticated\s+USING \(public\.has_financial_premium_access\(\)\) WITH CHECK \(public\.has_financial_premium_access\(\)\)/);
  });
});