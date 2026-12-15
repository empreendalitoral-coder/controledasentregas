import { useCallback, useEffect, useState } from "react";
import { HandHelping, Siren, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Sos = { id: string; nome: string; foto: string | null; bairro: string | null; tipo: string; detalhe: string | null; distancia_km: number; direcao: number; minutos: number; ajudantes: number; vou_ajudar: boolean; is_own: boolean };
const DIR = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
export const SOS_TIPOS: Record<string, string> = { pneu: "🛞 Pneu furado", bateria: "🔋 Bateria", combustivel: "⛽ Pane seca", atolado: "🚧 Atolado", ferramenta: "🔧 Ferramenta", outro: "❓ Outro" };

function since(m: number) { return m < 1 ? "agora" : m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)}h`; }

export function SosParceria() {
  const [rows, setRows] = useState<Sos[]>([]);
  const [open, setOpen] = useState(false);
  const [tipo, setTipo] = useState("pneu");
  const [detalhe, setDetalhe] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("get_radar_sos");
    setRows(error ? [] : ((data ?? []) as Sos[]));
  }, []);
  useEffect(() => { void load(); const t = setInterval(() => void load(), 60000); return () => clearInterval(t); }, [load]);

  const mine = rows.find((r) => r.is_own);
  const others = rows.filter((r) => !r.is_own);

  async function pedir() {
    setBusy(true);
    const { error } = await supabase.rpc("pedir_sos", { _tipo: tipo, _detalhe: detalhe });
    setBusy(false);
    if (error) { toast.error(/check-in|Detalhe/.test(error.message) ? error.message : "Não foi possível pedir apoio."); return; }
    toast.success("Pedido enviado aos parceiros até 15 km. Vale por 2 horas.");
    setOpen(false); setDetalhe(""); void load();
  }
  async function encerrar() {
    const { error } = await supabase.rpc("encerrar_sos");
    if (error) toast.error("Não foi possível encerrar."); else { toast.success("Pedido encerrado. Boa rota!"); void load(); }
  }
  async function ajudar(id: string) {
    const { error } = await supabase.rpc("vou_ajudar_sos", { _id: id });
    if (error) toast.error("Esse pedido não está mais ativo."); else { toast.success("Avisamos que você está indo!"); void load(); }
  }

  return (
    <div className="mt-3 space-y-2">
      {others.map((s) => (
        <div key={s.id} className="rounded-md border border-destructive/60 bg-destructive/10 p-2">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1 truncate text-sm font-semibold text-destructive"><Siren className="size-4 shrink-0 animate-pulse" />{s.nome} precisa de apoio</div>
              <div className="truncate text-xs">{SOS_TIPOS[s.tipo] ?? s.tipo}{s.detalhe ? ` · ${s.detalhe}` : ""}</div>
              <div className="truncate text-[11px] text-muted-foreground">{s.bairro || "Região próxima"} · ~{s.distancia_km} km {DIR[s.direcao]} · {since(s.minutos)} · {s.ajudantes} indo</div>
            </div>
            <Button size="sm" variant={s.vou_ajudar ? "outline" : "destructive"} disabled={s.vou_ajudar} onClick={() => void ajudar(s.id)}>
              <HandHelping className="mr-1 size-4" />{s.vou_ajudar ? "Indo" : "Vou ajudar"}
            </Button>
          </div>
        </div>
      ))}

      {mine ? (
        <div className="rounded-md border border-destructive bg-destructive/15 p-2 text-sm">
          <div className="font-semibold text-destructive">🚨 Seu pedido está ativo: {SOS_TIPOS[mine.tipo]}</div>
          <div className="text-xs">{mine.ajudantes ? `${mine.ajudantes} parceiro${mine.ajudantes > 1 ? "s" : ""} a caminho!` : "Aguardando parceiros próximos..."}</div>
          <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => void encerrar()}>Já resolvi, encerrar</Button>
        </div>
      ) : open ? (
        <div className="space-y-2 rounded-md border border-destructive/60 p-2">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold">Qual o problema?</span><Button size="icon" variant="ghost" aria-label="Fechar" onClick={() => setOpen(false)}><X className="size-4" /></Button></div>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(SOS_TIPOS).map(([k, v]) => (
              <Button key={k} size="sm" variant={tipo === k ? "destructive" : "outline"} onClick={() => setTipo(k)}>{v}</Button>
            ))}
          </div>
          <Input placeholder="Detalhe curto (opcional)" maxLength={60} value={detalhe} onChange={(e) => setDetalhe(e.target.value)} aria-label="Detalhe do pedido" />
          <Button variant="destructive" className="w-full" disabled={busy} onClick={() => void pedir()}>{busy ? "Enviando..." : "Enviar pedido de apoio"}</Button>
        </div>
      ) : (
        <Button variant="destructive" className="w-full" onClick={() => setOpen(true)}><Siren className="mr-2 size-4" /> Pedir apoio (SOS)</Button>
      )}
    </div>
  );
}
