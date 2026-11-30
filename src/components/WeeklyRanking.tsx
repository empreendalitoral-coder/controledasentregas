import { useEffect, useState } from "react";
import { Share2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
type Row = { posicao: number; nome: string; pacotes: number; taxa: number; is_own: boolean };

export function WeeklyRanking() {
  const [uid, setUid] = useState<string | null>(null);
  const [joined, setJoined] = useState<string | null>(null);
  const [estado, setEstado] = useState("SP");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const id = auth.user?.id ?? null;
      setUid(id);
      if (!id) return;
      const { data } = await supabase.from("ranking_participantes").select("estado").eq("user_id", id).maybeSingle();
      if (data) { setJoined(data.estado); setEstado(data.estado); }
    })();
  }, []);

  useEffect(() => {
    setRows(null); setError(false);
    void supabase.rpc("get_weekly_ranking", { _estado: estado }).then(({ data, error: e }) => {
      if (e) setError(true); else setRows((data ?? []) as Row[]);
    });
  }, [estado, joined]);

  async function join() {
    if (!uid) return;
    setBusy(true);
    const { error: e } = await supabase.from("ranking_participantes").upsert({ user_id: uid, estado });
    setBusy(false);
    if (e) { toast.error("Não foi possível entrar no ranking. Tente novamente."); return; }
    setJoined(estado); toast.success(`Você entrou no ranking de ${estado}!`);
  }
  async function leave() {
    if (!uid) return;
    setBusy(true);
    const { error: e } = await supabase.from("ranking_participantes").delete().eq("user_id", uid);
    setBusy(false);
    if (e) { toast.error("Não foi possível sair do ranking."); return; }
    setJoined(null); toast.success("Você saiu do ranking.");
  }
  async function invite() {
    const text = `Bora ver quem tem a melhor taxa de entrega de ${estado} essa semana? Entra no ranking do Entrega Pro: https://meuentregapro.app/conheca`;
    if (navigator.share) { try { await navigator.share({ text }); } catch { /* cancelado */ } return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  return (
    <section aria-label="Ranking da semana" className="mb-6 border-b border-border pb-5">
      <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <h2 className="flex min-w-0 items-center gap-2 text-base font-bold"><Trophy className="size-5 shrink-0 text-primary" /><span className="truncate">Ranking da semana</span></h2>
        <div className="w-28"><Select value={estado} onValueChange={setEstado}><SelectTrigger aria-label="Estado do ranking"><SelectValue /></SelectTrigger><SelectContent>{UFS.map((uf) => <SelectItem key={uf} value={uf}>{uf}</SelectItem>)}</SelectContent></Select></div>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">Maior taxa de entrega desde segunda-feira. Conta quem lançou pelo menos 50 pacotes na semana. Só aparece o primeiro nome, nunca valores.</p>
      {error ? <p role="alert" className="text-sm text-destructive">Não foi possível carregar o ranking.</p>
        : rows === null ? <p role="status" className="text-sm text-muted-foreground">Carregando ranking…</p>
        : rows.length === 0 ? <p className="rounded-lg border border-border bg-secondary/30 p-3 text-sm text-muted-foreground">Ninguém de {estado} no ranking ainda esta semana. Seja o primeiro e chame seus colegas!</p>
        : <ol className="space-y-1.5">{rows.map((r) => <li key={r.posicao} className={`grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-2 rounded-lg border p-2 text-sm ${r.is_own ? "border-primary/50 bg-primary/10" : "border-border"}`}>
            <span className="text-center font-bold">{r.posicao <= 3 ? ["🥇","🥈","🥉"][r.posicao - 1] : `${r.posicao}º`}</span>
            <span className="min-w-0 truncate">{r.nome}{r.is_own ? " (você)" : ""} <span className="text-xs text-muted-foreground">· {r.pacotes} pacotes</span></span>
            <strong className="shrink-0 text-primary">{Number(r.taxa).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</strong>
          </li>)}</ol>}
      <div className="mt-3 flex flex-wrap gap-2">
        {joined === estado ? <Button variant="outline" size="sm" disabled={busy} onClick={leave}>Sair do ranking</Button>
          : <Button size="sm" disabled={busy || !uid} onClick={join}>{joined ? `Trocar para ${estado}` : `Participar em ${estado}`}</Button>}
        <Button variant="secondary" size="sm" onClick={invite}><Share2 className="size-4" />Desafiar colegas</Button>
      </div>
    </section>
  );
}
