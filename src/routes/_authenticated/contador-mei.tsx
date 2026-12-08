import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Bot, Crown, ExternalLink, LoaderCircle, Send } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { usePremium } from "@/lib/premium";
import { perguntarMeiFn } from "@/lib/contador-mei.functions";
import { MeiPerfilPanel } from "@/components/MeiPerfilPanel";
import type { MeiSource } from "@/lib/contador-mei";

export const Route = createFileRoute("/_authenticated/contador-mei")({
  head: () => ({ meta: [
    { title: "Assistente MEI — Entrega Pro" }, { name: "description", content: "Tire dúvidas sobre MEI com orientação baseada em fontes oficiais." },
    { property: "og:title", content: "Assistente MEI — Entrega Pro" }, { property: "og:description", content: "Dúvidas sobre DAS, DASN, limite e notas para entregadores MEI." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: ContadorMei,
});

const SUGESTOES = ["Qual o limite de faturamento do MEI este ano?", "Como declarar a DASN-SIMEI?", "Preciso emitir nota para a transportadora?", "O que acontece se eu passar do limite?"];
type Msg = { role: "user" | "assistant"; content: string; sources?: MeiSource[] };

function ContadorMei() {
  const premium = usePremium();
  const perguntar = useServerFn(perguntarMeiFn);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [incluir, setIncluir] = useState(true);
  const [erro, setErro] = useState("");
  const ask = useMutation({
    mutationFn: (history: Msg[]) => perguntar({ data: { messages: history.slice(-20).map(({ role, content }) => ({ role, content })), year: new Date().getFullYear(), includeFinancial: incluir } }),
    onSuccess: (r) => setMessages((m) => [...m, { role: "assistant", content: r.answer, sources: r.sources }]),
    onError: (e) => setErro(e instanceof Error ? e.message : "Não consegui responder agora."),
  });
  function send(q: string) {
    const content = q.trim();
    if (!content || ask.isPending) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next); setText(""); setErro(""); ask.mutate(next);
  }

  if (premium.loading) return <AppShell title="Assistente MEI" back="/mais"><p className="ep-empty">Carregando…</p></AppShell>;
  if (!premium.ativo) return <AppShell title="Assistente MEI" back="/mais">
    <div className="ep-card mt-4 space-y-3 border-primary/40 text-center">
      <Crown className="mx-auto h-10 w-10 text-primary" />
      <h2 className="text-lg font-semibold">Seu assistente de MEI no bolso</h2>
      <p className="text-sm text-muted-foreground">Tire dúvidas sobre DAS, DASN-SIMEI, limite de faturamento, notas e Imposto de Renda, com respostas baseadas em fontes oficiais.</p>
      <Button asChild className="w-full"><Link to="/premium">Assinar o Premium</Link></Button>
    </div>
  </AppShell>;

  return <AppShell title="Assistente MEI" back="/mais">
    <div className="space-y-3 pb-4">
      <p className="text-xs text-muted-foreground">Orientação por IA com fontes oficiais. Não substitui um contador registrado em decisões importantes.</p>
      <MeiPerfilPanel />
      {messages.length === 0 && <div className="grid gap-2">{SUGESTOES.map((s) => <Button key={s} variant="outline" className="h-auto justify-start whitespace-normal text-left" onClick={() => send(s)}>{s}</Button>)}</div>}
      {messages.map((m, i) => <div key={i} className={m.role === "user" ? "ml-8 rounded-2xl bg-primary px-4 py-2 text-primary-foreground" : "mr-4 ep-card"}>
        {m.role === "assistant" && <Bot className="mb-1 h-4 w-4 text-primary" />}
        <p className="whitespace-pre-wrap text-sm">{m.content}</p>
        {m.sources && m.sources.length > 0 && <ul className="mt-2 space-y-1 border-t border-border pt-2">{m.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary underline"><ExternalLink className="h-3 w-3" />{s.title || s.url}</a></li>)}</ul>}
      </div>)}
      {ask.isPending && <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" />Consultando fontes oficiais…</p>}
      {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
      <label className="flex items-center justify-between gap-3 text-sm"><span>Usar meus números e Perfil MEI</span><Switch checked={incluir} onCheckedChange={setIncluir} /></label>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={6000} placeholder="Pergunte sobre o seu MEI…" className="min-h-12" />
        <Button type="submit" size="icon" aria-label="Enviar" disabled={ask.isPending || !text.trim()}><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  </AppShell>;
}
