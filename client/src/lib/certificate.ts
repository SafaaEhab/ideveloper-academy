/**
 * Digital certificate engine — iDeveloper Academy official design.
 *
 * Portrait A4, faithful reconstruction of the academy's printed certificate:
 * white background, thin rectangular border, curved blue corner graphics,
 * elegant serif heading, blue letter-spaced sub-heading, script divider,
 * the dedication paragraph, CTO/CEO signature areas and the circular
 * iDeveloper seal. Only the student's name is personal data — everything else
 * is fixed design copy.
 *
 * The certificate is painted on a <canvas> and wrapped into a portrait A4 PDF
 * via jsPDF. Canvas is used on purpose: the browser does the text shaping, so
 * Arabic student names render correctly.
 */

export const ACADEMY_LOGO =
  "https://res.cloudinary.com/alhiemg0/image/upload/f_auto,q_auto/logo.png";

export const ACADEMY_NAME = "iDeveloper Academy";

/** Portrait A4 at roughly 170 DPI. */
const W = 1414;
const H = 2000;

const SERIF = 'Georgia, "Times New Roman", "Playfair Display", serif';
const SANS = '"Segoe UI", "Noto Sans Arabic", Tahoma, Arial, sans-serif';
const ARABIC = '"Cairo", "Noto Sans Arabic", Tahoma, Arial, sans-serif';
const SCRIPT = '"Segoe Script", "Brush Script MT", "Great Vibes", cursive';

/** Brand palette — the blue is taken from the iDeveloper logo (#18489C). */
const INK = "#10161F";
const BODY = "#46525F";
const MUTED = "#6B7688";
const BLUE = "#18489C";
const BLUE_DEEP = "#0F2D66";
const LINE = "#C9CFD9";
const LINE_SOFT = "#E3E8F0";

/** Fixed design copy (spec: wording is preserved exactly). */
const HEADING = "CERTIFICATE";
const SUBHEADING = "OF ACHIEVEMENT";
const PRESENTED = "THIS CERTIFICATE IS PROUDLY PRESENTED TO";
const DIVIDER = "Congratulations";
const LINE_1 = "Your dedication and enthusiasm in exploring";
const LINE_3 = "Keep up the great work";
const CEO_NAME = "Ahmed Samir";
const CTO_NAME = ""; // Keep blank until the academy provides the CTO name.

export type CertificateCourse = {
  /** Short course key as shown in the academy, e.g. "Python". */
  courseName: string;
  /** Full certificate title, e.g. "Python Programming & Problem Solving". */
  courseTitle: string;
  /** One-line descriptor under the title. */
  courseSubtitle: string;
  /** The subject word that fills the dedication paragraph's blank. */
  subjectWord: string;
  sessionCount: number;
  monthCount: number;
};

export type CertificateInput = CertificateCourse & {
  studentName: string;
  accessCode: string;
  issuedOn?: Date;
};

export type IssuedCertificate = {
  fileName: string;
  serial: string;
  issuedOn: Date;
};

const letterSpacingSupported = () => {
  if (typeof document === "undefined") return false;
  try {
    return "letterSpacing" in document.createElement("canvas").getContext("2d")!;
  } catch {
    return false;
  }
};

const supports = letterSpacingSupported();

type DrawOptions = {
  font: string;
  color?: string;
  align?: CanvasTextAlign;
  tracking?: number;
  alpha?: number;
};

function setFont(ctx: CanvasRenderingContext2D, options: DrawOptions) {
  ctx.font = options.font;
  if (supports) {
    ctx.letterSpacing = `${options.tracking ?? 0}px`;
  }
}

/** Measures text, honoring tracking on engines that support it. */
function measure(ctx: CanvasRenderingContext2D, text: string, options: DrawOptions) {
  setFont(ctx, options);
  if (supports || !options.tracking) return ctx.measureText(text).width;
  let width = 0;
  for (const char of text) width += ctx.measureText(char).width + (options.tracking ?? 0);
  return width - (options.tracking ?? 0);
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: DrawOptions
) {
  const tracking = options.tracking ?? 0;
  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = supports || !tracking ? (options.align ?? "center") : "left";
  ctx.fillStyle = options.color ?? INK;
  if (options.alpha !== undefined) ctx.globalAlpha = options.alpha;

  if (!supports && tracking) {
    const width = measure(ctx, text, options);
    let cursor = x;
    if (options.align === "center") cursor = x - width / 2;
    else if (options.align === "right") cursor = x - width;
    setFont(ctx, options);
    for (const char of text) {
      ctx.fillText(char, cursor, y);
      cursor += ctx.measureText(char).width + tracking;
    }
  } else {
    setFont(ctx, options);
    ctx.fillText(text, x, y);
  }
  ctx.restore();
}

/** Shrinks the font until the text fits `maxWidth`. */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  build: (size: number) => string,
  startSize: number,
  minSize: number
) {
  let size = startSize;
  while (size > minSize) {
    const font = build(size);
    setFont(ctx, { font });
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return build(size);
}

function drawDivider(
  ctx: CanvasRenderingContext2D,
  y: number,
  from: number,
  to: number,
  color = LINE
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(from, y);
  ctx.lineTo(to, y);
  ctx.stroke();
  ctx.restore();
}

function loadImage(src: string, timeoutMs = 9000): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof Image === "undefined") {
      resolve(null);
      return;
    }
    const image = new Image();
    let settled = false;
    const finish = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    image.crossOrigin = "anonymous";
    image.onload = () => finish(image.naturalWidth > 0 ? image : null);
    image.onerror = () => finish(null);
    image.src = src;
    window.setTimeout(() => finish(image.complete && image.naturalWidth > 0 ? image : null), timeoutMs);
  });
}

const hasArabic = (value: string) => /[\u0600-\u06FF]/.test(value);

function drawBackground(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 300, 0, W / 2, 300, 900);
  glow.addColorStop(0, "rgba(24, 72, 156, 0.06)");
  glow.addColorStop(1, "rgba(24, 72, 156, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

/** Curved blue graphics: small lobes at the top corners and two wide
 *  swooshes hugging the bottom corners (kept low so the signature row and
 *  the seal stay on the white background). */
function drawCornerSwooshes(ctx: CanvasRenderingContext2D) {
  ctx.save();
  // Bottom-left swoosh.
  const left = ctx.createLinearGradient(0, H - 300, 520, H);
  left.addColorStop(0, BLUE_DEEP);
  left.addColorStop(1, BLUE);
  ctx.fillStyle = left;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H - 190);
  ctx.quadraticCurveTo(0, H - 320, 210, H - 320);
  ctx.quadraticCurveTo(520, H - 320, 520, H - 130);
  ctx.quadraticCurveTo(520, H - 40, 360, H);
  ctx.closePath();
  ctx.fill();

  // Bottom-right swoosh (mirrored).
  const right = ctx.createLinearGradient(W, H - 300, W - 520, H);
  right.addColorStop(0, BLUE_DEEP);
  right.addColorStop(1, BLUE);
  ctx.fillStyle = right;
  ctx.beginPath();
  ctx.moveTo(W, H);
  ctx.lineTo(W, H - 190);
  ctx.quadraticCurveTo(W, H - 320, W - 210, H - 320);
  ctx.quadraticCurveTo(W - 520, H - 320, W - 520, H - 130);
  ctx.quadraticCurveTo(W - 520, H - 40, W - 360, H);
  ctx.closePath();
  ctx.fill();

  // Small decorative lobes at the top corners.
  const lobe = ctx.createLinearGradient(0, 0, 220, 220);
  lobe.addColorStop(0, BLUE);
  lobe.addColorStop(1, BLUE_DEEP);
  ctx.fillStyle = lobe;
  ctx.beginPath();
  ctx.moveTo(58, 58);
  ctx.quadraticCurveTo(58, 250, 250, 250);
  ctx.quadraticCurveTo(58, 250, 58, 58);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W - 58, 58);
  ctx.quadraticCurveTo(W - 58, 250, W - 250, 250);
  ctx.quadraticCurveTo(W - 58, 250, W - 58, 58);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Thin rectangular page border with small blue corner ticks. */
function drawBorder(ctx: CanvasRenderingContext2D) {
  const inset = 44;
  ctx.save();
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  ctx.strokeStyle = LINE_SOFT;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(inset + 14, inset + 14, W - (inset + 14) * 2, H - (inset + 14) * 2);

  const arm = 46;
  const tick = 7;
  ctx.strokeStyle = BLUE;
  ctx.lineCap = "square";
  for (const [x, y, dx, dy] of [
    [inset + 14, inset + 14, 1, 1],
    [W - inset - 14, inset + 14, -1, 1],
    [inset + 14, H - inset - 14, 1, -1],
    [W - inset - 14, H - inset - 14, -1, -1],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(x + dx * arm, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * arm);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + dx * (arm + 16), y, tick, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y + dy * (arm + 16), tick, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSignature(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  name: string,
  title: string
) {
  const lineY = y - 44;
  drawDivider(ctx, lineY, cx - 220, cx + 220, LINE);

  if (name) {
    const font = fitFont(ctx, name, 440, (size) => `400 ${size}px ${SCRIPT}`, 56, 30);
    drawText(ctx, name, cx, y - 6, { font, color: INK, alpha: 0.9 });
  }
  drawText(ctx, title, cx, y + 46, {
    font: `600 24px ${SANS}`,
    color: MUTED,
    tracking: 5,
  });
}

function drawSeal(ctx: CanvasRenderingContext2D, logo: HTMLImageElement | null) {
  const cx = W / 2;
  const cy = 1480;
  const r = 118;
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(24, 72, 156, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 16, 0, Math.PI * 2);
  ctx.stroke();

  if (logo) {
    const maxW = 150;
    const maxH = 96;
    const ratio = Math.min(maxW / logo.naturalWidth, maxH / logo.naturalHeight);
    const w = logo.naturalWidth * ratio;
    const h = logo.naturalHeight * ratio;
    ctx.drawImage(logo, cx - w / 2, cy - h / 2, w, h);
  } else {
    drawText(ctx, "iD", cx, cy + 22, { font: `700 64px ${SERIF}`, color: BLUE });
  }
  ctx.restore();
}

function drawCertificate(
  ctx: CanvasRenderingContext2D,
  input: CertificateInput,
  logo: HTMLImageElement | null
) {
  drawBackground(ctx);
  drawBorder(ctx);
  drawCornerSwooshes(ctx);

  // Upper-right organizational logo.
  if (logo) {
    const ratio = Math.min(190 / logo.naturalWidth, 110 / logo.naturalHeight);
    const w = logo.naturalWidth * ratio;
    const h = logo.naturalHeight * ratio;
    ctx.save();
    ctx.drawImage(logo, W - 150 - w, 150, w, h);
    ctx.restore();
  }

  // ── Headings ─────────────────────────────────────────────────────────────
  drawText(ctx, HEADING, W / 2, 330, {
    font: `900 148px ${SERIF}`,
    color: INK,
    tracking: 6,
  });
  drawText(ctx, SUBHEADING, W / 2, 452, {
    font: `700 62px ${SERIF}`,
    color: BLUE,
    tracking: 20,
  });
  drawDivider(ctx, 486, W / 2 - 260, W / 2 + 260, BLUE);

  drawText(ctx, PRESENTED, W / 2, 586, {
    font: `600 27px ${SANS}`,
    color: MUTED,
    tracking: 5,
  });

  // ── Recipient name ───────────────────────────────────────────────────────
  const name = input.studentName.trim() || "Student";
  const nameFont = fitFont(
    ctx,
    name,
    1080,
    (size) => `700 ${size}px ${hasArabic(name) ? ARABIC : SERIF}`,
    104,
    40
  );
  drawText(ctx, name, W / 2, 716, { font: nameFont, color: INK });

  const rule = Math.min(1160, Math.max(460, measure(ctx, name, { font: nameFont }) + 140));
  drawDivider(ctx, 758, W / 2 - rule / 2, W / 2 + rule / 2, BLUE);
  ctx.save();
  ctx.fillStyle = BLUE;
  ctx.beginPath();
  ctx.moveTo(W / 2, 752);
  ctx.lineTo(W / 2 + 9, 758);
  ctx.lineTo(W / 2, 764);
  ctx.lineTo(W / 2 - 9, 758);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // ── Script divider ───────────────────────────────────────────────────────
  drawText(ctx, DIVIDER, W / 2, 852, {
    font: `400 74px ${SCRIPT}`,
    color: BLUE,
    alpha: 0.88,
  });

  // ── Dedication paragraph ─────────────────────────────────────────────────
  const subject = input.subjectWord || "Programming";
  drawText(ctx, LINE_1, W / 2, 958, {
    font: `400 33px ${SERIF}`,
    color: BODY,
  });
  const line2 = `the world of ${subject} are commendable.`;
  drawText(
    ctx,
    line2,
    W / 2,
    1010,
    { font: fitFont(ctx, line2, 1150, (size) => `700 ${size}px ${SERIF}`, 36, 24), color: INK }
  );
  drawText(ctx, LINE_3, W / 2, 1068, {
    font: `400 33px ${SERIF}`,
    color: BODY,
  });

  drawDivider(ctx, 1130, W / 2 - 300, W / 2 + 300, LINE);

  // ── Signatures and seal ──────────────────────────────────────────────────
  drawSeal(ctx, logo);
  drawSignature(ctx, 330, 1590, CTO_NAME, "CTO");
  drawSignature(ctx, W - 330, 1590, CEO_NAME, "CEO");
}

function slugify(value: string) {
  const cleaned = value
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w؀-ۿ-]+/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned.slice(0, 48) || "student";
}

const COURSE_PREFIX: Record<string, string> = {
  Python: "PY",
  Scratch: "SC",
  Web: "WB",
  Robotics: "RB",
};

function hash(input: string) {
  let value = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    value = Math.imul(value ^ input.charCodeAt(i), 16777619);
  }
  return value >>> 0;
}

export function certificateSerial(input: Pick<CertificateInput, "accessCode" | "courseName">, issuedOn: Date) {
  const prefix = COURSE_PREFIX[input.courseName] ?? input.courseName.slice(0, 2).toUpperCase();
  const digest = hash(`${input.accessCode}:${input.courseName}`).toString(36).toUpperCase();
  return `IDV-${issuedOn.getFullYear()}-${prefix}-${digest.slice(0, 6).padStart(6, "0")}`;
}

/**
 * Paints the certificate onto a fresh canvas.
 * Exported so it can be reused for an on-screen preview.
 */
export async function renderCertificateCanvas(
  input: CertificateInput,
  options: { logoUrl?: string; issuedOn?: Date } = {}
): Promise<HTMLCanvasElement | null> {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const logo = await loadImage(options.logoUrl ?? ACADEMY_LOGO);

  try {
    drawCertificate(ctx, input, logo);
  } catch (error) {
    // A tainted canvas (logo served without CORS headers) breaks drawing —
    // fall back to the monogram so the student still gets a certificate.
    console.warn("[certificate] styled render failed, retrying without logo", error);
    try {
      ctx.clearRect(0, 0, W, H);
      drawCertificate(ctx, input, null);
    } catch (retryError) {
      console.error("[certificate] render failed", retryError);
      return null;
    }
  }

  return canvas;
}

/**
 * Renders the certificate and triggers a PDF download.
 * Resolves with the issued certificate metadata, or `null` if rendering failed.
 */
export async function issueCertificate(input: CertificateInput): Promise<IssuedCertificate | null> {
  if (typeof document === "undefined") return null;

  const issuedOn = input.issuedOn ?? new Date();
  const serial = certificateSerial(input, issuedOn);
  const fileName = `iDeveloper-Certificate-${slugify(input.studentName)}-${input.courseName}.pdf`;

  // Give webfonts a chance to settle so the exported file matches the screen.
  try {
    await Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((resolve) => window.setTimeout(resolve, 2500)),
    ]);
  } catch {
    /* fonts API unavailable — fall through with system fonts */
  }

  const canvas = await renderCertificateCanvas(input, { issuedOn });
  if (!canvas) return null;

  let dataUrl: string;
  try {
    dataUrl = canvas.toDataURL("image/png");
  } catch (error) {
    console.error("[certificate] export failed", error);
    return null;
  }

  try {
    // jsPDF is only needed at graduation time, so it is fetched on demand
    // instead of shipping ~350 kB in the initial bundle.
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    pdf.addImage(dataUrl, "PNG", 0, 0, 210, 297, undefined, "FAST");
    pdf.setProperties({
      title: `${ACADEMY_NAME} — ${input.courseName} Certificate`,
      subject: `Issued to ${input.studentName}`,
      author: ACADEMY_NAME,
      creator: ACADEMY_NAME,
    });
    pdf.save(fileName);
  } catch (error) {
    // Never surface as an unhandled rejection — the caller shows a retry toast.
    console.error("[certificate] could not build the PDF", error);
    return null;
  }

  return { fileName, serial, issuedOn };
}

/** localStorage flag so a certificate is auto-issued once per course. */
const issuedKey = (accessCode: string, courseName: string) =>
  `idev-certificate-${accessCode}-${courseName}`;

export const hasIssuedCertificate = (accessCode: string, courseName: string) => {
  if (typeof localStorage === "undefined") return false;
  try {
    return localStorage.getItem(issuedKey(accessCode, courseName)) !== null;
  } catch {
    return false;
  }
};

export const markCertificateIssued = (accessCode: string, courseName: string, serial: string) => {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(issuedKey(accessCode, courseName), serial);
  } catch {
    /* storage unavailable */
  }
};
