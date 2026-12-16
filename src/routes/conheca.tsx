import { createFileRoute } from "@tanstack/react-router";
import { referralSearch } from "@/lib/referrals";
import { ConhecaPage } from "@/components/ConhecaPage";

const URL = "https://meuentregapro.app/conheca";
const TITLE = "Meu Entrega Pro — controle financeiro para entregadores";
const DESC = "Conheça tudo o que o Meu Entrega Pro faz pelo entregador de porta a porta: lançamentos, quinzenas, combustível, MEI, recibos, Feed, chat, ranking, radar e SOS. 3 dias grátis.";

export const Route = createFileRoute("/conheca")({
  validateSearch: referralSearch,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "Meu Entrega Pro — saiba quanto sobra das suas entregas" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: ConhecaPage,
});

