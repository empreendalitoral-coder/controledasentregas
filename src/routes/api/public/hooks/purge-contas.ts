import { createFileRoute } from "@tanstack/react-router";

/**
 * Rota chamada por pg_cron diariamente para apagar em definitivo contas
 * cujo período de 30 dias de exclusão já venceu.
 *
 * Autenticação: header `x-cron-secret` com o token privado de servidor.
 * O corpo pode ser vazio.
 */
export const Route = createFileRoute("/api/public/hooks/purge-contas")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { assertCronRequest } = await import("@/lib/cron-auth.server");
        // Accept the legacy private credential during migration, then the managed schedule credential.
        if (await assertCronRequest(request)) {
          const { authenticateCronRequest } = await import("@/integrations/supabase/cron-auth");
          const authFailure = await authenticateCronRequest(request);
          if (authFailure) return authFailure;
        }


        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Busca contas cujo prazo de 30 dias venceu e que ainda não foram purgadas.
        const { data: pendentes, error: errList } = await supabaseAdmin
          .from("contas_excluidas")
          .select("user_id")
          .lte("purge_em", new Date().toISOString())
          .is("purgada_em", null)
          .limit(100);

        if (errList) {
          console.error("[purge-contas] erro listando", errList);
          return new Response(JSON.stringify({ error: "internal_error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }

        let purgados = 0;
        let falhas = 0;


        for (const row of pendentes ?? []) {
          const uid = row.user_id;
          try {
            // Existing foreign keys cascade from Auth through profiles and owned rows.
            // Delete the root first: a restricting dependency must fail before any
            // financial rows are manually removed. Never delete tables one by one.
            const { error: errDel } = await supabaseAdmin.auth.admin.deleteUser(uid);
            if (errDel) throw errDel;
            // contas_excluidas also cascades, so there is no surviving row to mark.
            purgados += 1;
          } catch (e) {
            // Detalhes ficam apenas no log do servidor; a resposta não expõe IDs nem mensagens internas.
            console.error("[purge-contas] falha", uid, e);
            falhas += 1;
          }
        }

        return new Response(
          JSON.stringify({ ok: falhas === 0, purgados, pendentes: pendentes?.length ?? 0, falhas }),
          { status: falhas === 0 ? 200 : 500, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  },
});
