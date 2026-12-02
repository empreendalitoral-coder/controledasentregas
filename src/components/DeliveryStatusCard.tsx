import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Camera, Download, Loader2, Share2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { compressImage } from "@/lib/compress-image";
import { downloadImage } from "@/lib/image-download";
import { referralLandingLink, referralQuery } from "@/lib/referrals";
import {
  STATUS_CARD_PERIODS,
  hasCareerOverOneYear,
  statusCardCaption,
  statusCardMetrics,
  type StatusCardPeriod,
} from "@/lib/status-card";
import { renderStatusCardImage } from "@/lib/status-card-image";
import { useFullStore } from "@/lib/store";

export function DeliveryStatusCard() {
  const state = useFullStore();
  const [open, setOpen] = useState(false);
  const [customPhoto, setCustomPhoto] = useState<string>();
  const [includePhoto, setIncludePhoto] = useState(true);
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [preparingPhoto, setPreparingPhoto] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const referral = useQuery({ ...referralQuery, enabled: open });
  const link = referralLandingLink(referral.data?.wallet.code);
  const [period, setPeriod] = useState<StatusCardPeriod>("semana");
  const career = useMemo(() => hasCareerOverOneYear(state.lancamentos), [state.lancamentos]);
  const periods = (Object.keys(STATUS_CARD_PERIODS) as StatusCardPeriod[]).filter(
    (p) => p !== "trajetoria" || career,
  );
  const metrics = useMemo(
    () => statusCardMetrics(state.lancamentos, new Date(), period),
    [state.lancamentos, period],
  );
  const weekly = useMemo(() => statusCardMetrics(state.lancamentos), [state.lancamentos]);
  const anyPackages = useMemo(
    () => state.lancamentos.some((r) => r.trabalhou && (r.pacotes ?? 0) > 0),
    [state.lancamentos],
  );
  const name = state.motorista.nome.trim() || "Motorista";
  const photo = customPhoto ?? state.motorista.foto;
  const waitingForReferral = referral.isFetching;

  useEffect(() => {
    if (!open || waitingForReferral) return;
    let cancelled = false;
    let localUrl: string | undefined;
    setImage(null);
    setError("");
    renderStatusCardImage({ name, photo, includePhoto, link, metrics })
      .then((blob) => {
        if (cancelled) return;
        localUrl = URL.createObjectURL(blob);
        setImage({ blob, url: localUrl });
      })
      .catch(() => {
        if (!cancelled) setError("Não foi possível criar o card. Tente novamente.");
      });
    return () => {
      cancelled = true;
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, [open, waitingForReferral, name, photo, includePhoto, link, metrics, retry]);

  async function choosePhoto(file?: File) {
    if (!file) return;
    setPreparingPhoto(true);
    try {
      const blob = await compressImage(file, 1200, 0.82);
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Não foi possível ler esta foto."));
        reader.readAsDataURL(blob);
      });
      setCustomPhoto(dataUrl);
      setIncludePhoto(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível usar esta foto.");
    } finally {
      setPreparingPhoto(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function share() {
    if (!image || busy) return;
    const filename = `entrega-pro-card-${metrics.period}-${metrics.week.startKey}.png`;
    const file = new File([image.blob], filename, { type: "image/png" });
    const caption = statusCardCaption(metrics.periodLabel, link, metrics.copy.title);
    setBusy(true);
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Meu ${metrics.copy.title} — Entrega Pro`,
          text: caption,
        });
      } else {
        downloadImage(image.blob, filename);
        window.open(
          `https://wa.me/?text=${encodeURIComponent(caption)}`,
          "_blank",
          "noopener,noreferrer",
        );
        toast.info("Imagem baixada. Anexe-a à mensagem no WhatsApp.");
      }
    } catch (err) {
      if (!(err instanceof Error && err.name === "AbortError"))
        toast.error("Não foi possível compartilhar. Use Baixar imagem.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section aria-label="Meu card de status" className="ep-hero mb-6">
        <div className="relative z-10 flex items-start gap-3">
          <div className="ep-icon-chip shrink-0">
            <Trophy className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold">Seu card de status</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Mostre sua patente, entregas e taxa da semana, do mês ou do ano sem revelar quanto
              você ganhou.
            </p>
          </div>
        </div>
        <Button
          className="relative z-10 mt-4 w-full"
          disabled={!state.hydrated || Boolean(state.loadError) || !anyPackages}
          onClick={() => {
            setPeriod(weekly.packages > 0 ? "semana" : "mes");
            setOpen(true);
          }}
        >
          <Trophy className="size-4" />
          Criar meu card
        </Button>
        {state.hydrated && !anyPackages && (
          <p className="relative z-10 mt-2 text-center text-xs text-muted-foreground">
            Lance um dia com pacotes para criar o card.
          </p>
        )}
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[94dvh] w-[calc(100%-1rem)] max-w-md overflow-y-auto rounded-lg p-4">
          <DialogHeader>
            <DialogTitle>Meu {metrics.copy.title}</DialogTitle>
            <DialogDescription>
              {metrics.periodLabel} • {metrics.rank}
            </DialogDescription>
          </DialogHeader>
          <div
            role="tablist"
            aria-label="Período do card"
            className="grid gap-1 rounded-md bg-muted p-1"
            style={{ gridTemplateColumns: `repeat(${periods.length}, minmax(0, 1fr))` }}
          >
            {periods.map((p) => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={period === p}
                onClick={() => setPeriod(p)}
                className={`rounded px-1 py-1.5 text-xs font-semibold ${period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                {STATUS_CARD_PERIODS[p].tab}
              </button>
            ))}
          </div>
          {!career && (
            <p className="text-xs text-muted-foreground">
              O card da Trajetória libera quando você completar mais de 1 ano de lançamentos.
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              disabled={preparingPhoto}
              onClick={() => fileInput.current?.click()}
            >
              {preparingPhoto ? <Loader2 className="animate-spin" /> : <Camera />}Escolher foto
            </Button>
            <div className="flex items-center justify-between gap-2 rounded-md border border-border px-3">
              <label htmlFor="status-card-photo" className="text-xs">
                Mostrar foto
              </label>
              <Switch
                id="status-card-photo"
                checked={includePhoto}
                onCheckedChange={setIncludePhoto}
              />
            </div>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="Foto do card"
            onChange={(event) => void choosePhoto(event.target.files?.[0])}
          />
          <p className="text-xs text-muted-foreground">
            A foto é usada só nesta imagem e não é enviada para o Feed.
          </p>
          {metrics.packages === 0 ? (
            <p className="rounded-md border border-border p-4 text-center text-sm text-muted-foreground">
              Sem pacotes lançados {metrics.copy.within}. Escolha outro período.
            </p>
          ) : (
            <div className="mx-auto aspect-[9/16] max-h-[48dvh] w-full overflow-hidden rounded-md bg-card">
              {image && !waitingForReferral ? (
                <img
                  src={image.url}
                  alt={`Card de ${name}: patente ${metrics.rank}, ${metrics.deliveredLabel} entregas e taxa ${metrics.rateLabel}`}
                  className="size-full object-contain"
                />
              ) : error ? (
                <div className="grid size-full place-content-center gap-3 p-4 text-center">
                  <p className="text-sm text-destructive">{error}</p>
                  <Button variant="secondary" onClick={() => setRetry((value) => value + 1)}>
                    Tentar novamente
                  </Button>
                </div>
              ) : (
                <div className="grid size-full place-items-center">
                  <Loader2 className="size-7 animate-spin text-primary" aria-label="Criando card" />
                </div>
              )}
            </div>
          )}
          {referral.isError && (
            <p className="text-xs text-muted-foreground">
              Seu convite não carregou; o QR Code abre a página do app.
            </p>
          )}
          <div className="flex flex-col gap-2">
            <Button
              disabled={
                !image || waitingForReferral || busy || Boolean(error) || metrics.packages === 0
              }
              onClick={() => void share()}
            >
              <Share2 />
              {busy ? "Compartilhando…" : "Compartilhar no WhatsApp"}
            </Button>
            <Button
              variant="secondary"
              disabled={!image || waitingForReferral || Boolean(error) || metrics.packages === 0}
              onClick={() => {
                if (image)
                  downloadImage(
                    image.blob,
                    `entrega-pro-card-${metrics.period}-${metrics.week.startKey}.png`,
                  );
              }}
            >
              <Download />
              Baixar imagem
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
