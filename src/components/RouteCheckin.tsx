import { useCallback, useEffect, useState } from "react";
import { LocateFixed, LogOut, MapPin, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SosParceria } from "@/components/SosParceria";

type Parceiro = { nome: string; foto: string | null; bairro: string | null; distancia_km: number; direcao: number; minutos: number; is_own: boolean; meu_expira: string | null };
const DIR = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
const MAX_KM = 30;

function since(m: number) { return m < 1 ? "agora" : m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)}h`; }

function Avatar({ p, size }: { p: Parceiro; size: number }) {
  const ok = p.foto && /^(https?:|data:image)/.test(p.foto);
  return ok ? (
    <img src={p.foto!} alt={p.nome} width={size} height={size} className="rounded-full border-2 border-primary object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="flex items-center justify-center rounded-full border-2 border-primary bg-primary/20 text-xs font-bold text-primary" style={{ width: size, height: size }}>
      {p.nome.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function RouteCheckin() {
  const [rows, setRows] = useState<Parceiro[] | null>(null);
  const [bairro, setBairro] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("get_radar_parceiros");
    setRows(error ? [] : ((data ?? []) as Parceiro[]));
  }, []);
  useEffect(() => { void load(); const t = setInterval(() => void load(), 120000); return () => clearInterval(t); }, [load]);

  const me = rows?.find((r) => r.is_own);
  const others = rows?.filter((r) => !r.is_own) ?? [];

  function checkin() {
    if (!navigator.geolocation) { toast.error("Seu celular não liberou a localização."); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { error } = await supabase.rpc("fazer_checkin", {
          _lat: Math.round(pos.coords.latitude * 100) / 100,
          _lng: Math.round(pos.coords.longitude * 100) / 100,
          _bairro: bairro,
        });
        setBusy(false);
        if (error) { toast.error(error.message.includes("Brasil") || error.message.includes("Bairro") ? error.message : "Não foi possível fazer o check-in."); return; }
        toast.success("Check-in feito! Você fica visível por 4 horas.");
        void load();
      },
      () => { setBusy(false); toast.error("Permita a localização para fazer o check-in."); },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  }
  async function sair() {
    const { error } = await supabase.rpc("sair_checkin");
    if (error) toast.error("Não foi possível sair."); else { toast.success("Você saiu do radar."); void load(); }
  }

  return (
    <section className="mb-4 rounded-lg border border-border bg-card p-3">
      <div className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold">Check-in da Rota</h2>
          <p className="text-xs text-muted-foreground">Veja parceiros rodando perto de você</p>
        </div>
        {me && <Button size="icon" variant="ghost" aria-label="Atualizar radar" onClick={() => void load()}><RefreshCw className="size-4" /></Button>}
      </div>

      {!me ? (
        <div className="space-y-2">
          <Input placeholder="Bairro ou região (opcional)" maxLength={40} value={bairro} onChange={(e) => setBairro(e.target.value)} aria-label="Bairro ou região" />
          <Button className="w-full" disabled={busy || rows === null} onClick={checkin}>
            <LocateFixed className="mr-2 size-4" /> {busy ? "Localizando..." : "Fazer check-in"}
          </Button>
          <p className="text-[11px] text-muted-foreground">Por segurança da carga, ninguém vê sua rua: só a distância aproximada e o bairro que você escrever. Some sozinho em 4h.</p>
        </div>
      ) : (
        <>
          <div className="relative mx-auto aspect-square w-full max-w-72 overflow-hidden rounded-full border border-primary/40 bg-primary/5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="absolute rounded-full border border-primary/25" style={{ inset: `${(i - 1) * 16.6}%` }} />
            ))}
            <div className="absolute inset-0 animate-spin rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,transparent_300deg,color-mix(in_oklab,var(--primary)_35%,transparent)_360deg)] [animation-duration:4s]" />
            {DIR.filter((_, i) => i % 2 === 0).map((d, i) => (
              <span key={d} className="absolute text-[10px] text-muted-foreground" style={{ left: `${50 + 46 * Math.sin((i * Math.PI) / 2)}%`, top: `${50 - 46 * Math.cos((i * Math.PI) / 2)}%`, transform: "translate(-50%,-50%)" }}>{d}</span>
            ))}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><Avatar p={me} size={36} /></div>
            {others.map((p, i) => {
              const r = 14 + (Math.min(p.distancia_km, MAX_KM) / MAX_KM) * 30;
              const a = ((p.direcao * 45 + (i % 3) * 9 - 9) * Math.PI) / 180;
              return (
                <div key={i} title={`${p.nome} · ~${p.distancia_km} km`} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + r * Math.sin(a)}%`, top: `${50 - r * Math.cos(a)}%` }}>
                  <Avatar p={p} size={28} />
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {others.length ? `${others.length} parceiro${others.length > 1 ? "s" : ""} num raio de 30 km` : "Ninguém fez check-in perto de você ainda. Chame a galera da base!"}
          </p>
          <ul className="mt-2 space-y-2">
            {others.map((p, i) => (
              <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-md bg-muted/40 p-2">
                <Avatar p={p} size={32} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{p.nome}</div>
                  <div className="flex items-center gap-1 truncate text-xs text-muted-foreground"><MapPin className="size-3 shrink-0" />{p.bairro || "Região próxima"} · {since(p.minutos)}</div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-primary">~{p.distancia_km} km {DIR[p.direcao]}</span>
              </li>
            ))}
          </ul>
          <SosParceria />
          <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => void sair()}>
            <LogOut className="mr-2 size-4" /> Sair do radar
          </Button>
        </>
      )}
    </section>
  );
}
