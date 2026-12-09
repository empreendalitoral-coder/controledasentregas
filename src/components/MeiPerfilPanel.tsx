import { useEffect, useState } from "react";
import { ChevronDown, Save, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { meiProfileContext, type MeiDasMonth, type MeiTipo } from "@/lib/contador-mei";

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function MeiPerfilPanel({ showDas = true, initiallyOpen = false }: { showDas?: boolean; initiallyOpen?: boolean }) {
  const [user, setUser] = useState<{ id: string } | null>(null);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setUser(data.user)); }, []);
  const year = new Date().getFullYear();
  const [open, setOpen] = useState(initiallyOpen);
  const [abertura, setAbertura] = useState("");
  const [tipo, setTipo] = useState<MeiTipo>("comum");
  const [cnae, setCnae] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [razaoSocial, setRazaoSocial] = useState("");
  const [das, setDas] = useState<Record<string, MeiDasMonth>>({});
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    setLoaded(false);
    setLoadError(false);
    (async () => {
      try {
      const [p, d] = await Promise.all([
        supabase.from("mei_perfil").select("data_abertura,tipo,cnae,cnpj,razao_social").eq("user_id", user.id).maybeSingle(),
        showDas ? supabase.from("mei_das").select("competencia,receita_externa,das_pago,valor_das").eq("user_id", user.id).like("competencia", `${year}-%`) : Promise.resolve({ data: [], error: null }),
      ]);
      if (!alive) return;
      if (p.error || d.error) throw p.error ?? d.error;
      if (p.data) { setAbertura(p.data.data_abertura ?? ""); setTipo(p.data.tipo as MeiTipo); setCnae(p.data.cnae ?? ""); setCnpj(p.data.cnpj ?? ""); setRazaoSocial(p.data.razao_social ?? ""); }
      else setOpen(true);
      const map: Record<string, MeiDasMonth> = {};
      for (const r of d.data ?? []) map[r.competencia] = { ...r, receita_externa: Number(r.receita_externa), valor_das: r.valor_das == null ? null : Number(r.valor_das) };
      setDas(map); setLoaded(true);
      } catch { if (alive) setLoadError(true); }
    })();
    return () => { alive = false; };
  }, [user, year, showDas, retry]);

  const month = (c: string): MeiDasMonth => das[c] ?? { competencia: c, receita_externa: 0, das_pago: false, valor_das: null };
  const setMonth = (c: string, patch: Partial<MeiDasMonth>) => setDas((m) => ({ ...m, [c]: { ...month(c), ...patch } }));
  const ctx = meiProfileContext({ data_abertura: abertura || null, tipo, cnae: cnae || null }, Object.values(das), year);

  async function salvar() {
    if (!user || !loaded || saving) return;
    const document = cnpj.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    if (document && !/^[A-Z0-9]{12}[0-9]{2}$/.test(document)) {
      toast.error("Informe o CNPJ completo, com 14 caracteres.");
      return;
    }
    setSaving(true);
    try {
    const p = await supabase.from("mei_perfil").upsert({ user_id: user.id, data_abertura: abertura || null, tipo, cnae: cnae.trim() || null, cnpj: document || null, razao_social: razaoSocial.trim() || null, updated_at: new Date().toISOString() });
    if (p.error) throw p.error;
    const rows = Object.values(das).map((d) => ({ ...d, user_id: user.id, updated_at: new Date().toISOString() }));
    const d = showDas && rows.length ? await supabase.from("mei_das").upsert(rows) : { error: null };
    if (d.error) throw d.error;
    toast.success("Perfil MEI salvo");
    } catch { toast.error("Não foi possível salvar. Confira sua conexão e tente de novo."); }
    finally { setSaving(false); }
  }

  if (loadError) return <div className="ep-card space-y-3"><p className="text-sm text-muted-foreground">Não foi possível carregar seus dados do MEI.</p><Button type="button" variant="outline" onClick={() => setRetry((r) => r + 1)}>Tentar novamente</Button></div>;
  if (!loaded) return <p className="text-sm text-muted-foreground">Carregando seus dados do MEI…</p>;
  return <div className="ep-card space-y-3">
    <Button type="button" variant="ghost" className="flex h-auto w-full items-center justify-between whitespace-normal p-0 text-left hover:bg-transparent" onClick={() => setOpen(!open)} aria-expanded={open}>
      <span><span className="font-semibold">Meu MEI</span><span className="block text-xs text-muted-foreground">{showDas ? `Limite ${year}: ${brl(ctx?.limiteAno ?? 0)} · DAS em aberto: ${ctx?.dasEmAberto.length ?? 0}` : "CNPJ e dados da empresa"}</span></span>
      <ChevronDown className={`h-5 w-5 shrink-0 transition ${open ? "rotate-180" : ""}`} />
    </Button>
    {open && <div className="space-y-3">
      <p className="flex items-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="size-4 shrink-0" />Somente você tem acesso a estes dados.</p>
      <label className="block text-sm">CNPJ<Input value={cnpj} maxLength={18} autoCapitalize="characters" placeholder="00.000.000/0000-00" onChange={(e) => setCnpj(e.target.value.toUpperCase())} /></label>
      <label className="block text-sm">Razão social<Input value={razaoSocial} maxLength={150} onChange={(e) => setRazaoSocial(e.target.value)} /></label>
      <label className="block text-sm">Data de abertura do MEI<Input type="date" value={abertura} onChange={(e) => setAbertura(e.target.value)} /></label>
      <div className="text-sm">Tipo de MEI
        <div className="mt-1 grid grid-cols-2 gap-2">{(["comum", "caminhoneiro"] as const).map((t) => <Button key={t} type="button" variant={tipo === t ? "default" : "outline"} onClick={() => setTipo(t)}>{t === "comum" ? "MEI comum" : "Caminhoneiro"}</Button>)}</div>
      </div>
      <label className="block text-sm">Ocupação / CNAE<Input value={cnae} maxLength={120} placeholder="Ex.: 5320-2/02 Entrega rápida" onChange={(e) => setCnae(e.target.value)} /></label>
      {showDas && <>
      <div className="text-sm font-medium">Meus DAS de {year}</div>
      <p className="text-xs text-muted-foreground">Marque os meses pagos e informe o que faturou fora do app.</p>
      <div className="space-y-2">{MESES.map((nome, i) => {
        const c = `${year}-${String(i + 1).padStart(2, "0")}`; const m = month(c);
        return <div key={c} className="grid grid-cols-[3rem_auto_minmax(0,1fr)_minmax(0,1fr)] items-center gap-2">
          <span className="text-sm">{nome}</span>
          <Checkbox aria-label={`DAS de ${nome} pago`} checked={m.das_pago} onCheckedChange={(v) => setMonth(c, { das_pago: v === true })} />
          <Input inputMode="decimal" aria-label={`Valor do DAS de ${nome}`} placeholder="DAS R$" value={m.valor_das ?? ""} onChange={(e) => setMonth(c, { valor_das: e.target.value ? Math.max(0, Number(e.target.value.replace(",", ".")) || 0) : null })} />
          <Input inputMode="decimal" aria-label={`Faturamento fora do app em ${nome}`} placeholder="Fora do app" value={m.receita_externa || ""} onChange={(e) => setMonth(c, { receita_externa: Math.max(0, Number(e.target.value.replace(",", ".")) || 0) })} />
        </div>;
      })}</div>
      </>}
      <Button type="button" className="w-full" onClick={salvar} disabled={saving}><Save className="mr-2 h-4 w-4" />{saving ? "Salvando…" : "Salvar Perfil MEI"}</Button>
    </div>}
  </div>;
}
