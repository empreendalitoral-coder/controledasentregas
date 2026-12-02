import type { statusCardMetrics } from "@/lib/status-card";

export type StatusCardImageData = {
  name: string;
  photo?: string;
  includePhoto: boolean;
  link: string;
  metrics: ReturnType<typeof statusCardMetrics>;
};

function roundedPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

async function loadPhoto(source: string) {
  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Não foi possível ler esta foto."));
    image.src = source;
  });
  return image;
}

function drawPhotoCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  ctx.drawImage(
    image,
    (image.naturalWidth - sourceWidth) / 2,
    (image.naturalHeight - sourceHeight) / 2,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height,
  );
}

/** Browser-only artwork: the selected photo stays local and is never uploaded. */
export async function renderStatusCardImage(data: StatusCardImageData): Promise<Blob> {
  await document.fonts.ready;
  const [{ create: createQr }, photo] = await Promise.all([
    import("qrcode"),
    data.includePhoto && data.photo
      ? loadPhoto(data.photo).catch(() => undefined)
      : Promise.resolve(undefined),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Não foi possível criar a imagem neste aparelho.");
  const theme = getComputedStyle(document.documentElement);
  const color = (name: string) => theme.getPropertyValue(`--${name}`).trim();
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    token = "foreground",
    weight = 600,
    maxWidth = 900,
    align: CanvasTextAlign = "left",
  ) => {
    ctx.font = `${weight} ${size}px Outfit, sans-serif`;
    while (ctx.measureText(value).width > maxWidth && size > 20) {
      size -= 2;
      ctx.font = `${weight} ${size}px Outfit, sans-serif`;
    }
    ctx.fillStyle = color(token);
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
    ctx.textAlign = "left";
  };

  ctx.fillStyle = color("background");
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = color("primary");
  ctx.beginPath();
  ctx.moveTo(600, 0);
  ctx.lineTo(1080, 0);
  ctx.lineTo(1080, 900);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  text("ENTREGA PRO", 64, 88, 40, "primary", 800);
  text(data.metrics.copy.heading, 64, 136, 24, "muted-foreground", 600);
  text(data.metrics.periodLabel, 1016, 88, 25, "foreground", 600, 500, "right");

  ctx.fillStyle = color("card");
  roundedPath(ctx, 48, 190, 984, 1390, 44);
  ctx.fill();
  ctx.strokeStyle = color("border");
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = color("primary");
  roundedPath(ctx, 48, 190, 984, 14, 7);
  ctx.fill();

  const photoX = 94,
    photoY = 270,
    photoW = 440,
    photoH = 550;
  ctx.fillStyle = color("secondary");
  roundedPath(ctx, photoX, photoY, photoW, photoH, 34);
  ctx.fill();
  ctx.save();
  roundedPath(ctx, photoX, photoY, photoW, photoH, 34);
  ctx.clip();
  if (photo) {
    drawPhotoCover(ctx, photo, photoX, photoY, photoW, photoH);
  } else {
    text(
      (data.name.trim()[0] ?? "M").toUpperCase(),
      photoX + photoW / 2,
      photoY + 330,
      250,
      "muted-foreground",
      700,
      300,
      "center",
    );
  }
  ctx.restore();
  ctx.strokeStyle = color("primary");
  ctx.lineWidth = 5;
  roundedPath(ctx, photoX, photoY, photoW, photoH, 34);
  ctx.stroke();

  text("GERAL", 770, 320, 28, "muted-foreground", 700, 370, "center");
  text(data.metrics.overallLabel, 770, 485, 180, "primary", 800, 390, "center");
  text("TAXA DE ENTREGA", 770, 545, 25, "foreground", 700, 380, "center");
  text(data.metrics.rateLabel, 770, 620, 64, "foreground", 700, 390, "center");
  ctx.fillStyle = color("secondary");
  roundedPath(ctx, 610, 684, 330, 92, 20);
  ctx.fill();
  text(data.metrics.rank.toUpperCase(), 775, 743, 32, "primary", 800, 290, "center");

  text(data.name.trim() || "Motorista", 94, 920, 70, "foreground", 800, 880);
  text(data.metrics.copy.lane, 96, 972, 25, "muted-foreground", 600);

  const stats = [
    { label: "ENTREGAS", value: data.metrics.deliveredLabel },
    { label: "PACOTES", value: data.metrics.packagesLabel },
    { label: "INSUCESSOS", value: data.metrics.failuresLabel },
  ];
  stats.forEach((stat, index) => {
    const x = 94 + index * 302;
    ctx.fillStyle = color("surface");
    roundedPath(ctx, x, 1030, 278, 190, 26);
    ctx.fill();
    text(stat.value, x + 139, 1130, 72, index === 0 ? "primary" : "foreground", 800, 240, "center");
    text(stat.label, x + 139, 1182, 23, "muted-foreground", 700, 240, "center");
  });
  text(
    `${data.metrics.days} ${data.metrics.days === 1 ? "dia com entregas" : "dias com entregas"} ${data.metrics.copy.within}`,
    94,
    1295,
    30,
    "foreground",
    600,
  );
  text(
    `${data.metrics.totalDeliveredLabel} entregas concluídas no total`,
    94,
    1345,
    28,
    "muted-foreground",
    500,
  );
  text(
    "Resultado calculado com meus lançamentos no app.",
    94,
    1455,
    24,
    "muted-foreground",
    500,
    850,
  );

  ctx.fillStyle = color("primary");
  ctx.fillRect(0, 1620, 1080, 300);
  text("FAÇA SEU CARD E CONTROLE SUA ROTA", 64, 1700, 29, "primary-foreground", 800, 690);
  text("meuentregapro.app", 64, 1760, 40, "primary-foreground", 800, 680);
  text("3 dias grátis • sem cartão", 64, 1810, 26, "primary-foreground", 600, 640);

  const qr = createQr(data.link, { errorCorrectionLevel: "M" });
  const quiet = 4;
  const qrSize = 218;
  const moduleSize = qrSize / (qr.modules.size + quiet * 2);
  ctx.fillStyle = color("foreground");
  roundedPath(ctx, 800, 1660, 224, 224, 18);
  ctx.fill();
  ctx.fillStyle = color("background");
  for (let row = 0; row < qr.modules.size; row += 1) {
    for (let column = 0; column < qr.modules.size; column += 1) {
      if (qr.modules.get(row, column))
        ctx.fillRect(
          803 + (column + quiet) * moduleSize,
          1663 + (row + quiet) * moduleSize,
          Math.ceil(moduleSize),
          Math.ceil(moduleSize),
        );
    }
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Não foi possível gerar a imagem. Tente novamente."));
    }, "image/png"),
  );
}
