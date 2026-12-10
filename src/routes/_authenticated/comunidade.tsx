import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { CommunityModerationDialog, type CommunityModerationAction } from "@/components/CommunityModerationDialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { compressImage } from "@/lib/compress-image";
import { Ban, Camera, Crown, ImagePlus, X, Flag, LoaderCircle, Lock, MessageCircle, MoreVertical, Reply, Send, ShieldCheck, ShieldX, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { PrivatePhoto } from "@/components/PrivatePhoto";

type Message = Database["public"]["Functions"]["get_community_messages"]["Returns"][number];
type ReportReason = "spam" | "ofensa" | "golpe" | "dados_pessoais" | "outro";
type AccessStatus = {
  premium_required: boolean;
  has_access: boolean;
  is_admin: boolean;
  premium_valid: boolean;
  transition_days_remaining: number;
  transition_ends_at: string | null;
};

const ROOMS: { id: string; label: string }[] = [
  { id: "BR", label: "Brasil (geral)" },
  ...["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map((uf) => ({ id: uf, label: uf })),
];
const ROOM_KEY = "ep-community-room";

const RULES = [
  "Trate todos com respeito. Ofensas, ameaças e discriminação não são permitidas.",
  "Não envie links, convites, propaganda, correntes ou mensagens repetidas.",
  "Não publique telefone, e-mail, endereço ou outros dados pessoais.",
  "Fotos: apenas uma por mensagem e nunca mostre etiquetas, nomes ou dados de clientes.",
  "Não compartilhe golpes, conteúdo ilegal ou informações que coloquem alguém em risco.",
  "Denuncie abusos e use o bloqueio quando não quiser ver mensagens de uma pessoa.",
];

export const Route = createFileRoute("/_authenticated/comunidade")({
  head: () => ({
    meta: [
      { title: "Comunidade — Entrega Pro" },
      { name: "description", content: "Converse em tempo real com outros motoristas cadastrados no Entrega Pro." },
      { property: "og:title", content: "Comunidade — Entrega Pro" },
      { property: "og:description", content: "Converse em tempo real com outros motoristas cadastrados no Entrega Pro." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://meuentregapro.app/comunidade" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/comunidade" }],
  }),
  component: CommunityPage,
});

function CommunityPage() {
  const [userId, setUserId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [content, setContent] = useState("");
  const [replying, setReplying] = useState<Message | null>(null);
  const [reporting, setReporting] = useState<Message | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason>("spam");
  const [reportDetails, setReportDetails] = useState("");
  const [access, setAccess] = useState<AccessStatus | null>(null);
  const [anonymousEnabled, setAnonymousEnabled] = useState(false);
  const [changingAnonymous, setChangingAnonymous] = useState(false);
  const [moderating, setModerating] = useState<{ id: string; action: CommunityModerationAction } | null>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [preparingPhoto, setPreparingPhoto] = useState(false);
  const [viewingPhoto, setViewingPhoto] = useState<string | null>(null);
  const [room, setRoom] = useState("BR");
  const roomRef = useRef("BR");
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);

  const load = useCallback(async () => {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;
    if (!user || !mountedRef.current) return;
    setUserId(user.id);
    if (!user.email_confirmed_at) {
      if (mountedRef.current) setLoading(false);
      return;
    }
    const { data: accessRows, error: accessError } = await supabase.rpc("get_community_access_status");
    const accessStatus = accessRows?.[0] as AccessStatus | undefined;
    if (!mountedRef.current) return;
    if (accessError || !accessStatus) {
      toast.error("Não foi possível verificar seu acesso à Comunidade.");
      setLoading(false);
      return;
    }
    setAccess(accessStatus);
    if (!accessStatus.has_access) {
      setLoading(false);
      return;
    }
    const [{ data: member }, { data: rows, error }] = await Promise.all([
      supabase.from("community_members").select("rules_accepted_at, anonymous_enabled").eq("user_id", user.id).maybeSingle(),
      supabase.rpc("get_community_messages", { _room: roomRef.current }),
    ]);
    if (!mountedRef.current) return;
    if (error) toast.error("Não foi possível carregar a Comunidade.");
    setAccepted(Boolean(member?.rules_accepted_at));
    setAnonymousEnabled(Boolean(member?.anonymous_enabled) && accessStatus.premium_valid);
    setRulesOpen(!member?.rules_accepted_at);
    setMessages(rows ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const saved = window.localStorage.getItem(ROOM_KEY);
    if (saved && ROOMS.some((item) => item.id === saved)) { roomRef.current = saved; setRoom(saved); }
    void load();
    const channel = supabase
      .channel(`community-live-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "community_events" }, () => void load())
      .subscribe();
    return () => { mountedRef.current = false; void supabase.removeChannel(channel); };
  }, [load]);

  useEffect(() => {
    if (!loading) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [loading, messages.length]);

  async function acceptRules() {
    if (!userId) return;
    const now = new Date().toISOString();
    const { error } = await supabase.from("community_members").upsert({ user_id: userId, rules_accepted_at: now });
    if (error) {
      toast.error("Não foi possível registrar o aceite das regras.");
      return;
    }
    setAccepted(true);
    setRulesOpen(false);
    toast.success("Regras aceitas. Bem-vindo à Comunidade!");
  }

  async function sendMessage() {
    const text = content.trim() || (photo ? "📷 Foto" : "");
    if (!text || !userId) return;
    setSending(true);
    let imagePath: string | null = null;
    if (photo) {
      imagePath = `${userId}/${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await supabase.storage.from("community-photos").upload(imagePath, photo, { contentType: "image/jpeg" });
      if (uploadError) {
        setSending(false);
        return toast.error("Não foi possível enviar a foto. Tente novamente.");
      }
    }
    const { error } = await supabase.from("community_messages").insert({
      author_id: userId,
      author_name: "",
      content: text,
      reply_to: replying?.id ?? null,
      image_path: imagePath,
      room: roomRef.current,
    });
    setSending(false);
    if (error) {
      if (imagePath) void supabase.storage.from("community-photos").remove([imagePath]);
      return toast.error(readCommunityError(error.message));
    }
    setContent("");
    clearPhoto();
    setReplying(null);
    await load();
  }

  function changeRoom(next: string) {
    roomRef.current = next;
    setRoom(next);
    setReplying(null);
    window.localStorage.setItem(ROOM_KEY, next);
    void load();
  }

  function clearPhoto() {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhoto(null);
    setPhotoPreview(null);
    if (fileRef.current) fileRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
  }

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setPreparingPhoto(true);
    try {
      const blob = await compressImage(file);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhoto(blob);
      setPhotoPreview(URL.createObjectURL(blob));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível usar esta foto.");
      if (fileRef.current) fileRef.current.value = "";
      if (cameraRef.current) cameraRef.current.value = "";
    } finally {
      setPreparingPhoto(false);
    }
  }

  async function submitReport() {
    if (!reporting || !userId) return;
    const { error } = await supabase.from("community_reports").insert({
      message_id: reporting.id,
      reporter_id: userId,
      reason: reportReason,
      details: reportDetails.trim() || null,
    });
    if (error) return toast.error(error.code === "23505" ? "Você já denunciou esta mensagem." : readCommunityError(error.message));
    setReporting(null);
    setReportDetails("");
    toast.success("Denúncia enviada para análise.");
  }

  async function block(message: Message) {
    const { error } = await supabase.rpc("block_community_message", { _message_id: message.id });
    if (error) return toast.error(readCommunityError(error.message));
    toast.success(`${message.is_anonymous ? "O participante" : message.author_name} foi bloqueado.`);
    await load();
  }

  async function changeAnonymous(enabled: boolean) {
    if (!access?.premium_valid) return;
    setChangingAnonymous(true);
    const { error } = await supabase.rpc("set_community_anonymous", { _enabled: enabled });
    setChangingAnonymous(false);
    if (error) return toast.error(readCommunityError(error.message));
    setAnonymousEnabled(enabled);
    toast.success(enabled ? "Suas próximas mensagens serão anônimas." : "Suas próximas mensagens mostrarão seu perfil.");
  }

  if (loading) {
    return <AppShell title="Comunidade" back="/mais"><div className="ep-empty"><LoaderCircle className="size-6 animate-spin text-primary" /><span className="mt-2 text-sm">Entrando na Comunidade…</span></div></AppShell>;
  }


  if (access?.premium_required && !access.has_access) {
    return (
      <AppShell title="Comunidade" back="/mais">
        <section className="ep-premium-cta text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-primary/20 text-primary"><Lock className="size-7" /></div>
          <span className="ep-pro-tag mt-4"><Crown className="size-3" /> PRO</span>
          <h2 className="mt-3 text-xl font-bold">Comunidade no Premium</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">Converse com outros motoristas, compartilhe experiências e participe do canal geral com um plano Premium ativo.</p>
          <Button asChild className="mt-5 w-full"><Link to="/premium"><Crown />Ver planos Premium</Link></Button>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell
      conversation
      title="Comunidade"
      back="/mais"
      right={<Button variant="ghost" size="icon" aria-label="Ver regras" onClick={() => setRulesOpen(true)}><ShieldCheck className="size-5" /></Button>}
    >
      <div className="mb-4 flex items-center gap-3 border-b border-border pb-4"><div className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground"><MessageCircle className="size-6" /></div><div><h2 className="font-display text-lg font-semibold">Motoristas Entrega Pro</h2><p className="text-xs text-muted-foreground">{room === "BR" ? "Sala Brasil" : `Sala ${room}`}</p></div>
        <div className="ml-auto w-36"><Select value={room} onValueChange={changeRoom}><SelectTrigger aria-label="Escolher sala"><SelectValue /></SelectTrigger><SelectContent>{ROOMS.map((item) => <SelectItem key={item.id} value={item.id}>{item.id === "BR" ? item.label : `Sala ${item.label}`}</SelectItem>)}</SelectContent></Select></div></div>

      <Link to="/feed" className="mb-4 flex items-center gap-3 rounded-lg border border-primary/40 bg-primary/10 p-3">
        <Camera className="size-5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1"><div className="text-sm font-semibold">Feed da Estrada</div><div className="text-xs text-muted-foreground">Veja o dia a dia dos motoristas em fotos</div></div>
        <span className="text-primary">›</span>
      </Link>

      {access?.premium_required && access.transition_days_remaining > 0 && !access.premium_valid && !access.is_admin && (
        <Link to="/premium" className="mb-3 flex items-center gap-3 rounded-lg border border-primary/40 bg-primary/10 p-3">
          <Crown className="size-5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1"><div className="text-sm font-semibold">Acesso gratuito por mais {access.transition_days_remaining} dias</div><div className="text-xs text-muted-foreground">Depois, a Comunidade fará parte do Premium.</div></div>
          <span className="text-primary">›</span>
        </Link>
      )}

      <section className="mb-4 flex items-center gap-3 border-b border-border pb-3">
        <div className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-muted-foreground"><UserRound className="size-4" /></div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold">Falar como anônimo</span><span className="ep-pro-tag"><Crown className="size-3" /> PRO</span></div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Nome e foto ocultos nas próximas mensagens.</p>
          {!access?.premium_valid && <Link to="/premium" className="mt-1 inline-block text-xs font-semibold text-primary">Ver planos Premium</Link>}
        </div>
        <Switch aria-label="Falar como anônimo" checked={anonymousEnabled} disabled={!accepted || !access?.premium_valid || changingAnonymous} onCheckedChange={(checked) => void changeAnonymous(checked)} />
      </section>

      {messages.length === 0 ? (
        <div className="ep-empty"><MessageCircle className="size-8 text-primary" /><strong className="mt-3 text-foreground">Comece a conversa</strong><span className="mt-1 text-sm">Compartilhe uma dica ou tire uma dúvida com outros motoristas.</span></div>
      ) : (
        <ol className="space-y-3" aria-live="polite">
          {messages.map((message, index) => {
            const own = message.is_own;
            return (
              <li key={message.id}>
                {(index === 0 || new Date(messages[index - 1].created_at).toDateString() !== new Date(message.created_at).toDateString()) && <div className="my-5 text-center"><time className="rounded-full bg-secondary px-3 py-1 text-[11px] font-medium text-muted-foreground">{formatDay(message.created_at)}</time></div>}
                <div className={`flex items-end gap-2 ${own ? "flex-row-reverse" : ""}`}>

                <Avatar name={message.author_name} photo={message.author_photo} />
                <article className={`min-w-0 max-w-[82%] rounded-lg px-3 py-2.5 ${own ? "rounded-br-sm bg-chat-own text-chat-own-foreground" : "rounded-bl-sm border border-border bg-card text-card-foreground"}`}>
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold">{own ? "Você" : message.author_name}</div>
                      
                    </div>
                    {!message.removed_at && (!own || access?.is_admin) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="-mr-2 -mt-1 size-8" aria-label="Opções da mensagem"><MoreVertical className="size-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {!own && <DropdownMenuItem onSelect={() => setReplying(message)}><Reply />Responder</DropdownMenuItem>}
                          {!own && <DropdownMenuItem onSelect={() => setReporting(message)}><Flag />Denunciar</DropdownMenuItem>}
                           {!own && <DropdownMenuItem className="text-destructive" onSelect={() => void block(message)}><Ban />Bloquear participante</DropdownMenuItem>}
                          {access?.is_admin && <DropdownMenuItem onSelect={() => setModerating({ id: message.id, action: "hide" })}><ShieldX />Ocultar pela moderação</DropdownMenuItem>}
                          {access?.is_admin && <DropdownMenuItem className="text-destructive" onSelect={() => setModerating({ id: message.id, action: "delete" })}><Trash2 />Excluir definitivamente</DropdownMenuItem>}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                  {message.reply_preview && (
                    <div className={`mt-2 rounded-sm border-l-2 border-current px-2 py-1.5 text-[11px] ${own ? "bg-chat-own-foreground/10" : "bg-secondary"}`}>
                      <strong>{message.reply_author_name}</strong><div className="truncate">{message.reply_preview}</div>
                    </div>
                  )}
                  {message.removed_at ? <p className={`mt-2 text-sm italic ${own ? "text-chat-own-foreground/80" : "text-muted-foreground"}`}>Mensagem removida pela moderação.</p> : <>
                    {message.image_path && <Button variant="ghost" className="mt-2 block h-auto overflow-hidden rounded-md p-0" onClick={() => setViewingPhoto(message.image_path)} aria-label="Ampliar foto"><PrivatePhoto bucket="community-photos" path={message.image_path} alt="Foto enviada na Comunidade" loading="lazy" className="max-h-72 w-full object-cover" /></Button>}
                    {!(message.image_path && message.content === "📷 Foto") && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{message.content}</p>}
                  </>}
                <div className="mt-1 text-right text-[10px] opacity-70"><time>{formatTime(message.created_at)}</time></div>
                </article>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <div ref={bottomRef} />

      {accepted && (
        <div className="community-composer sticky bottom-16 z-20 -mx-4 mt-4 border-t border-border bg-background/95 px-4 pb-2 pt-3 backdrop-blur">
          {replying && <div className="mb-2 flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-xs"><Reply className="size-3.5 text-primary" /><span className="min-w-0 flex-1 truncate">Respondendo a {replying.is_anonymous ? "Anônimo" : replying.author_name}: {replying.content}</span><Button variant="ghost" size="sm" onClick={() => setReplying(null)}>Cancelar</Button></div>}
          {photoPreview && (
            <div className="relative mb-2 inline-block">
              <img src={photoPreview} alt="Foto selecionada" className="h-24 rounded-md border border-border object-cover" />
              <Button type="button" variant="secondary" size="icon" className="absolute -right-2 -top-2 size-7 rounded-full" onClick={clearPhoto} aria-label="Remover foto"><X className="size-4" /></Button>
            </div>
          )}
          <div className="flex items-end gap-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(event) => void pickPhoto(event.target.files?.[0])} />
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(event) => void pickPhoto(event.target.files?.[0])} />
            <DropdownMenu open={photoMenuOpen} onOpenChange={(open) => {
              if (open && !access?.premium_valid && !access?.is_admin) {
                toast("Envio de fotos é exclusivo para assinantes Premium.", { action: { label: "Ver planos", onClick: () => { window.location.href = "/premium"; } } });
                return;
              }
              setPhotoMenuOpen(open);
            }}>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0" disabled={sending || preparingPhoto || Boolean(photo)} aria-label="Adicionar foto">{preparingPhoto ? <LoaderCircle className="animate-spin" /> : <Camera />}</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onSelect={() => cameraRef.current?.click()}><Camera />Tirar foto</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => fileRef.current?.click()}><ImagePlus />Galeria</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Textarea aria-label="Mensagem" value={content} onChange={(event) => setContent(event.target.value)} maxLength={500} rows={1} placeholder="Escreva uma mensagem…" className="max-h-32 min-h-11 resize-none rounded-lg bg-card text-sm" />
            <Button size="icon" className="size-11 shrink-0" disabled={sending || preparingPhoto || (!content.trim() && !photo)} onClick={() => void sendMessage()} aria-label="Enviar mensagem">{sending ? <LoaderCircle className="animate-spin" /> : <Send />}</Button>
          </div>
          <div className="mt-1 text-right text-[10px] text-muted-foreground">{content.length}/500</div>
        </div>
      )}

      <Dialog open={viewingPhoto !== null} onOpenChange={(open) => !open && setViewingPhoto(null)}>
        <DialogContent className="w-[calc(100%-1rem)] max-w-2xl rounded-lg bg-card p-2">
          <DialogHeader className="sr-only"><DialogTitle>Foto</DialogTitle><DialogDescription>Foto ampliada</DialogDescription></DialogHeader>
          {viewingPhoto && <PrivatePhoto bucket="community-photos" path={viewingPhoto} alt="Foto ampliada" className="max-h-[80vh] w-full rounded-md object-contain" />}
        </DialogContent>
      </Dialog>
      <RulesDialog open={rulesOpen} accepted={accepted} onOpenChange={setRulesOpen} onAccept={acceptRules} />
      <Dialog open={reporting !== null} onOpenChange={(open) => !open && setReporting(null)}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-lg bg-card p-5">
          <DialogHeader><DialogTitle>Denunciar mensagem</DialogTitle><DialogDescription>A equipe analisará a denúncia. O autor não verá quem denunciou.</DialogDescription></DialogHeader>
          <Select value={reportReason} onValueChange={(value) => setReportReason(value as ReportReason)}>
            <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="spam">Spam ou divulgação</SelectItem><SelectItem value="ofensa">Ofensa ou ameaça</SelectItem><SelectItem value="golpe">Golpe ou fraude</SelectItem><SelectItem value="dados_pessoais">Dados pessoais</SelectItem><SelectItem value="outro">Outro motivo</SelectItem></SelectContent>
          </Select>
          <Textarea value={reportDetails} onChange={(event) => setReportDetails(event.target.value)} maxLength={300} placeholder="Detalhes opcionais" />
          <DialogFooter className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => setReporting(null)}>Cancelar</Button><Button onClick={() => void submitReport()}>Enviar denúncia</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <CommunityModerationDialog
        messageId={moderating?.id ?? null}
        action={moderating?.action ?? "hide"}
        onOpenChange={(open) => { if (!open) setModerating(null); }}
        onCompleted={async (messageId, action) => {
          const removedPath = messages.find((message) => message.id === messageId)?.image_path;
          if (removedPath) void supabase.storage.from("community-photos").remove([removedPath]);
          setMessages((current) => action === "delete"
            ? current.filter((message) => message.id !== messageId)
            : current.map((message) => message.id === messageId
              ? { ...message, content: "Conteúdo removido pela moderação.", image_path: null as unknown as string, removed_at: new Date().toISOString() }
              : message));
          await load();
        }}
      />
    </AppShell>
  );
}

function RulesDialog({ open, accepted, onOpenChange, onAccept }: { open: boolean; accepted: boolean; onOpenChange: (open: boolean) => void; onAccept: () => Promise<void> }) {
  return <Dialog open={open} onOpenChange={(next) => accepted && onOpenChange(next)}><DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-lg bg-card p-5" onPointerDownOutside={(event) => !accepted && event.preventDefault()} onEscapeKeyDown={(event) => !accepted && event.preventDefault()}><DialogHeader><DialogTitle>Regras da Comunidade</DialogTitle><DialogDescription>Um espaço seguro e útil para motoristas. Leia antes de participar.</DialogDescription></DialogHeader><ol className="space-y-3 text-sm">{RULES.map((rule, index) => <li key={rule} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">{index + 1}</span><span>{rule}</span></li>)}</ol><DialogFooter>{accepted ? <Button onClick={() => onOpenChange(false)}>Fechar</Button> : <Button className="w-full" onClick={() => void onAccept()}><ShieldCheck />Li e aceito as regras</Button>}</DialogFooter></DialogContent></Dialog>;
}

function Avatar({ name, photo }: { name: string; photo: string | null }) {
  return <div className="size-9 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">{photo ? <img src={photo} alt="" className="size-full object-cover" /> : <span className="grid size-full place-items-center text-xs font-bold">{name.slice(0, 1).toUpperCase()}</span>}</div>;
}

function formatTime(value: string) {
  const date = new Date(value);
  return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function formatDay(value: string) {
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return "Hoje";
  today.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Ontem";
  return date.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

function readCommunityError(message: string) {
  if (message.includes("Links não são permitidos")) return "Links não são permitidos na Comunidade.";
  if (message.includes("Aguarde alguns segundos")) return "Aguarde alguns segundos antes de enviar outra mensagem.";
  if (message.includes("limite de mensagens")) return "Você atingiu o limite de mensagens desta hora.";
  if (message.includes("suspensa")) return "Sua participação na Comunidade está suspensa temporariamente.";
  if (message.includes("Confirme seu e-mail")) return "Confirme seu e-mail antes de participar da Comunidade.";
  if (message.includes("faz parte do Premium")) return "A Comunidade agora faz parte do Premium.";
  if (message.includes("modo anônimo é exclusivo")) return "O modo anônimo é exclusivo do Premium.";
  if (message.includes("não pode bloquear a si mesmo")) return "Você não pode bloquear sua própria mensagem.";
  return "Não foi possível concluir esta ação.";
}