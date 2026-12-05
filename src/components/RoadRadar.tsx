import { useCallback, useEffect, useState } from "react";
import { CloudRain, Clock, Car, AlertTriangle, ShieldAlert, Radar, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const TIPOS = [
  { id: "galpao", label: "Galpão travado", icon: Clock, cls: "border-amber-500/50 bg-amber-500/10 text-amber-300" },
  { id: "chuva", label: "Chuva / alagado", icon: CloudRain, cls: "border-sky-500/50 bg-sky-500/10 text-sky-300" },
  { id: "transito", label: "Trânsito parado", icon: Car, cls: "border-red-500/50 bg-red-500/10 text-red-300" },
  { id: "atencao", label: "Atenção na rota", icon: AlertTriangle, cls: "border-orange-500/50 bg-orange-500/10 text-orange-300" },
  { id: "fiscalizacao", label: "Fiscalização", icon: ShieldAlert, cls: "border-violet-500/50 bg-violet-500/10 text-violet-300" },
] as const;
type Alerta = { id: string; tipo: string; descricao: string | null; autor: string; created_at: string; ainda: number; liberou: number; meu_voto: string | null; is_own: boolean };
const KEY = "radar-estado";

function ago(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  return m < 1 ? "agora" : m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}min` : ""}`;
}

export function RoadRadar() {
  const [estado, setEstado] = useState("SP");
  const [uid, setUid] = useState<string | null>(null);
  const [rows, setRows] = useState<Alerta[] | null>(null);
  const [tipo, setTipo] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const s = localStorage.getItem(KEY); if (s && UFS.includes(s)) setEstado(s);
    void supabase.auth.getUser().then(({ data }) => setUid(data.user?.id ?? null));
  }, []);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("get_radar_alertas", { _estado: estado });
    if (error) { setRows([]); return; }
    setRows((data ?? []) as Alerta[]);
  }, [estado]);

  useEffect(() => { setRows(null); void load(); const t = setInterval(() => void load(), 60000); return () => clearInterval(t); }, [load]);

  async function enviar() {
    if (!uid || !tipo) return;
    setBusy(true);
    const { error } = await supabase.from("radar_alertas").insert({ author_id: uid, estado, tipo, descricao: texto || null });
    setBusy(false);
    if (error) { toast.error(error.message.includes("Aguarde") || error.message.includes("Links") ? error.message : "Não foi possível enviar o alerta."); return; }
    toast.success("Alerta enviado! Some sozinho em 3 horas.");
    setTipo(null); setTexto(""); void load();
  }
  async function votar(a: Alerta, voto: "ainda" | "liberou") {
    if (!uid) return;
    const { error } = a.meu_voto === voto
      ? await supabase.from("radar_confirmacoes").delete().eq("alerta_id", a.id).eq("user_id", uid)
      : await supabase.from("radar_confirmacoes").upsert({ alerta_id: a.id, user_id: uid, voto });
    if (error) toast.error("Não foi possível registrar."); else void load();
  }
  async function apagar(a: Alerta) {
    const { error } = await supabase.from("radar_alertas").delete().eq("id", a.id);
    if (error) toast.error("Não foi possível apagar."); else void load();
  }

  return (
    <section aria-label="Radar da Estrada" className="mb-6 border-b border-border pb-5">
      <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Radar className="size-5 shrink-0 text-primary" />
          <div className="min-w-0"><h2 className="truncate text-base font-bold">Radar da Estrada</h2><p className="text-xs text-muted-foreground">Avisos dos colegas · somem em 3h</p></div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Select value={estado} onValueChange={(v) => { setEstado(v); localStorage.setItem(KEY, v); }}>
            <SelectTrigger className="h-9 w-20" aria-label="Estado do radar"><SelectValue /></SelectTrigger>
            <SelectContent>{UFS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
          </Select>
          <Button size="icon" variant="ghost" aria-label="Atualizar radar" onClick={() => void load()}><RefreshCw className="size-4" /></Button>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {TIPOS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTipo(tipo === t.id ? null : t.id)}
            className={`flex items-center gap-2 rounded-lg border p-2 text-left text-xs font-semibold ${t.cls} ${tipo === t.id ? "ring-2 ring-primary" : ""}`}>
            <t.icon className="size-4 shrink-0" /><span className="min-w-0">{t.label}</span>
          </button>
        ))}
      </div>
      {tipo && (
        <div className="mb-4 flex gap-2">
          <input value={texto} onChange={(e) => setTexto(e.target.value.slice(0, 120))} placeholder="Onde? (opcional) Ex: Galpão Cajamar, rampa 4"
            aria-label="Detalhe do alerta" className="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm" />
          <Button onClick={() => void enviar()} disabled={busy}>Avisar {estado}</Button>
        </div>
      )}

      {rows === null ? <p className="text-sm text-muted-foreground">Carregando alertas…</p>
        : rows.length === 0 ? <p className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">Nenhum alerta em {estado} agora. Viu algo na rota? Toque num botão acima e avise os colegas.</p>
        : <ul className="space-y-2">{rows.map((a) => {
            const t = TIPOS.find((x) => x.id === a.tipo) ?? TIPOS[3];
            const normalizou = a.liberou > a.ainda;
            return (
              <li key={a.id} className={`rounded-lg border p-3 ${normalizou ? "border-border opacity-60" : t.cls.split(" ").slice(0, 2).join(" ")}`}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold"><t.icon className="size-4 shrink-0" />{t.label}{normalizou && <span className="text-xs font-normal text-emerald-400">· normalizou</span>}</div>
                    {a.descricao && <p className="mt-1 break-words text-sm">{a.descricao}</p>}
                    <p className="mt-1 text-xs text-muted-foreground">{a.autor} · {ago(a.created_at)}</p>
                  </div>
                  {a.is_own && <Button size="icon" variant="ghost" aria-label="Apagar alerta" onClick={() => void apagar(a)}><Trash2 className="size-4" /></Button>}
                </div>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant={a.meu_voto === "ainda" ? "default" : "outline"} onClick={() => void votar(a, "ainda")}>Ainda tá assim ({a.ainda})</Button>
                  <Button size="sm" variant={a.meu_voto === "liberou" ? "default" : "outline"} onClick={() => void votar(a, "liberou")}>Liberou ({a.liberou})</Button>
                </div>
              </li>
            );
          })}</ul>}
    </section>
  );
}
