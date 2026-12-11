import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const migrations = readdirSync(join(process.cwd(), "drizzle", "migrations"))
  .filter((file) => /^\d{4}_.*\.sql$/.test(file))
  .sort()
  .map((file) => readFileSync(join(process.cwd(), "drizzle", "migrations", file), "utf8"))
  .join("\n");

describe("acesso direto a funções internas do banco", () => {
  it.each([
    "check_referral_payment_values",
    "community_reply_same_room",
    "guard_referral_payment",
    "notify_community_message_change",
    "preserve_community_premium_activation",
    "record_referral_payment",
  ])("não permite chamar %s fora do gatilho", (fn) => {
    expect(migrations).toContain(
      `REVOKE EXECUTE ON FUNCTION public.${fn}() FROM PUBLIC, anon, authenticated;`,
    );
  });

  it("não libera as métricas de crescimento para visitantes", () => {
    expect(migrations).toContain(
      "REVOKE EXECUTE ON FUNCTION public.get_growth_metrics(integer) FROM anon;",
    );
  });
});
