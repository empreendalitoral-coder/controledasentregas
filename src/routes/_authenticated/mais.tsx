import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useFullStore, actions } from "@/lib/store";
import { usePremium, useIsAdmin, useCommunityAccess } from "@/lib/premium";
import {
  Calendar,
  FileText,
  TrendingUp,
  Download,
  Upload,
  Settings,
  Info,
  Fuel,
  Wrench,
  ReceiptText,
  User,
  RotateCcw,
  Crown,
  LogOut,
  Shield,
  Wallet2,
  Lock,
  Stethoscope,
  MessagesSquare,
  Gift,
  Bot,

} from "lucide-react";
import { toast } from "sonner";
import { useRef, useState } from "react";
import { BRL, computeResumo } from "@/lib/calc";
import { ConfirmAction } from "@/components/ConfirmAction";
import { Button } from "@/components/ui/button";
import { escapeReportText } from "@/lib/report-html";

export const Route = createFileRoute("/_authenticated/mais")({
  head: () => ({
    meta: [
      { title: "Mais — Entrega Pro" },
      { name: "description", content: "Todas as funções do Entrega Pro: financeiro, manutenção, perfil e Premium." },
      { property: "og:title", content: "Mais — Entrega Pro" },
      { property: "og:description", content: "Todas as funções do Entrega Pro: financeiro, manutenção, perfil e Premium." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://meuentregapro.app/mais" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/mais" }],
  }),
  component: MaisPage,
});

function MaisPage() {
  const [importing, setImporting] = useState(false);
  const state = useFullStore();
  const premium = usePremium();
  const admin = useIsAdmin();
  const communityAccess = useCommunityAccess();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  function exportar() {
    try {
      const json = actions.exportJSON();
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `entrega-pro-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Backup exportado");
    } catch {
      toast.error("Falha ao exportar");
    }
  }

  function importar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || importing) return;
    setImporting(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const counts = await actions.importJSON(String(reader.result));
        toast.success(`${counts.total} registro(s) restaurado(s) com segurança`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Arquivo inválido");
      } finally {
        setImporting(false);
      }
    };
    reader.onerror = () => {
      setImporting(false);
      toast.error("Não foi possível ler o arquivo");
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function gerarRelatorio() {
    const win = window.open("", "_blank");
    if (!win) { toast.error("Habilite pop-ups"); return; }
    const now = new Date();
    const inicio = new Date(now.getFullYear(), now.getMonth(), 1);
    const fim = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const r = computeResumo(state, { inicio, fim });
    const html = `<!doctype html><html><head><meta charset='utf-8'><title>Relatório</title>
<style>body{font-family:system-ui,sans-serif;padding:24px}h1{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:8px}td{padding:6px 8px;border-bottom:1px solid #ddd;font-size:13px}.r{text-align:right}.pos{color:#0a7f3e;font-weight:600}.neg{color:#b00020;font-weight:600}</style></head><body>
<h1>Entrega Pro — Relatório Mensal</h1>
<div>${escapeReportText(state.motorista.nome || "Motorista")}</div>
<div>${inicio.toLocaleDateString("pt-BR")} a ${fim.toLocaleDateString("pt-BR")}</div>
<table>
<tr><td>Dias trabalhados</td><td class='r'>${r.dias_trabalhados}</td></tr>
<tr><td>Pacotes</td><td class='r'>${r.pacotes}</td></tr>
<tr><td>KM</td><td class='r'>${r.km}</td></tr>
<tr><td>Bruto</td><td class='r pos'>${BRL(r.valor_bruto)}</td></tr>
<tr><td>Descontos</td><td class='r neg'>- ${BRL(r.descontos)}</td></tr>
<tr><td>Combustível</td><td class='r neg'>- ${BRL(r.combustivel)}</td></tr>
<tr><td><b>Lucro real</b></td><td class='r pos'><b>${BRL(r.lucro_real)}</b></td></tr>
</table>
<script>window.print()</script></body></html>`;
    win.document.write(html);
    win.document.close();
  }

  async function resetar() {
    try { await actions.reset(); toast.success("Dados apagados"); } catch (e) { toast.error(e instanceof Error ? e.message : ""); }
  }

  async function sair() {
    await actions.signOut();
    navigate({ to: "/auth" });
  }

  const groups: { title: string; items: { icon: typeof Calendar; label: string; onClick?: () => void; to?: string; highlight?: boolean; destructive?: boolean }[] }[] = [
    { title: "Conta", items: [{ icon: User, label: "Perfil do motorista", to: "/perfil" }, { icon: Gift, label: "Indique e ganhe", to: "/indicacoes" }, ...(admin.isAdmin ? [{ icon: Shield, label: "Painel Administrativo", to: "/admin" as const }] : [])] },
    { title: "Comunidade", items: [{ icon: MessagesSquare, label: "Comunidade de motoristas", to: "/comunidade", highlight: communityAccess.premiumRequired }] },
    { title: "Trabalho", items: [{ icon: Fuel, label: "Abastecimentos", to: "/abastecimentos" }, { icon: Wrench, label: "Manutenção", to: "/manutencao" }, { icon: ReceiptText, label: "Multas", to: "/multas" }, { icon: Calendar, label: "Recebimentos", to: "/recebimentos" }] },
    { title: "Financeiro", items: [{ icon: Bot, label: "Assistente MEI (Premium)", to: "/contador-mei", highlight: true }, { icon: FileText, label: "Notas e recibos", to: "/notas" }, { icon: Wallet2, label: "Central Financeira Premium", to: "/financeiro", highlight: true }, { icon: TrendingUp, label: "Gráficos e Lucro Real", to: "/graficos" }, { icon: Settings, label: "Resumo mensal completo", to: "/resumo" }, { icon: FileText, label: "Relatório mensal (imprimir)", onClick: gerarRelatorio }] },
    { title: "Dados", items: [{ icon: Stethoscope, label: "Diagnóstico do aplicativo", to: "/diagnostico" }, { icon: Download, label: "Exportar backup (JSON)", onClick: exportar }, { icon: Upload, label: "Importar backup", onClick: () => fileRef.current?.click() }, { icon: RotateCcw, label: "Apagar todos os dados", onClick: resetar, destructive: true }] },
    { title: "Suporte", items: [{ icon: MessagesSquare, label: "Enviar sugestão", to: "/feedback" }, { icon: Info, label: "Sobre o app", onClick: () => toast.info("Entrega Pro v2.0") }, { icon: LogOut, label: "Sair da conta", onClick: sair }] },
  ];

  return (
    <AppShell title="Mais">
      <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={importar} disabled={importing} />

      <Link to="/perfil" className="ep-card flex items-center gap-3">
        <div className="size-12 rounded-full bg-secondary grid place-items-center overflow-hidden border border-border">
          {state.motorista.foto ? (
            <img src={state.motorista.foto} alt="" className="size-full object-cover" />
          ) : (
            <span className="text-lg">{(state.motorista.nome || "?").slice(0, 1).toUpperCase()}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold">{state.motorista.nome || "Configurar perfil"}</div>
          <div className="text-xs text-muted-foreground truncate">
            {state.motorista.transportadora || "Adicione seus dados"}
          </div>
        </div>
        {premium.ativo && <span className="ep-badge-premium"><Crown className="size-3" /> Premium</span>}
      </Link>

      <div className="mt-4 space-y-4">
      {groups.map((group) => <section key={group.title}><h2 className="ep-section-title">{group.title}</h2><ul className="ep-card divide-y divide-border p-0 overflow-hidden">
        {group.items.map((it) => {
          const Icon = it.icon;
          const inner = (
            <div className="flex min-h-12 items-center gap-3 px-4 py-2.5">
              <div className={`ep-icon-chip ${it.destructive ? "bg-destructive/15 text-destructive" : ""}`}><Icon className={`size-4 ${it.highlight ? "text-primary" : ""}`} /></div>
              <span className={`flex-1 text-sm ${it.highlight ? "font-semibold text-primary" : it.destructive ? "text-destructive" : ""}`}>{it.label}</span>
              {it.highlight && (
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                  {!premium.ativo && <Lock className="size-3" />} PRO
                </span>
              )}
              <span className="text-muted-foreground">›</span>
            </div>
          );

          return (
            <li key={it.label}>
              {it.to ? <Link to={it.to}>{inner}</Link> : it.destructive ? <ConfirmAction trigger={<Button variant="ghost" className="h-auto w-full justify-start rounded-none p-0 font-normal">{inner}</Button>} title="Apagar todos os dados?" description="Esta ação remove definitivamente os lançamentos e registros desta conta. Revise antes de continuar." confirmLabel="Sim, apagar tudo" destructive onConfirm={it.onClick || (() => {})} /> : <Button variant="ghost" onClick={it.onClick} className="h-auto w-full justify-start rounded-none p-0 font-normal">{inner}</Button>}
            </li>
          );
        })}
      </ul></section>)}
      </div>

      {!premium.ativo && !premium.loading && (
        <Link to="/premium" className="mt-4 ep-card block bg-gradient-to-br from-primary/15 via-card to-card border-primary/40">
          <div className="flex items-start gap-3">
            <div className="size-10 rounded-lg bg-primary/25 grid place-items-center text-primary">
              <Crown className="size-5" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-primary">Assine o Premium</div>
              <div className="text-xs text-muted-foreground">
                Desbloqueie a Central Financeira completa.
              </div>
            </div>
          </div>
          <div className="mt-3 w-full h-11 rounded-md bg-primary text-primary-foreground font-semibold grid place-items-center">
            Ver planos
          </div>
        </Link>
      )}

      {premium.ativo && premium.plano === "teste" && (
        <Link to="/premium" className="mt-4 ep-card block">
          <div className="text-sm">
            <span className="font-semibold text-primary">Teste grátis ativo</span> — restam {premium.diasRestantes} dias.
            Toque para assinar e continuar com tudo liberado.
          </div>
        </Link>
      )}
    </AppShell>
  );
}
