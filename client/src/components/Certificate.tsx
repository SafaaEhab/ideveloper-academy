import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import sealImage from "@/assets/certificate-seal.jpg";
import "./Certificate.css";

/**
 * The exact Google Fonts stylesheet used by the original certificate design.
 * It is injected lazily so the fonts are only requested on pages that actually
 * show a certificate.
 */
const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Great+Vibes&family=Cinzel:wght@500;700&display=swap";
const GOOGLE_FONTS_ID = "idev-certificate-google-fonts";

const PRINT_MODE_CLASS = "idev-certificate-print-mode";

/** Arabic letters, including presentation forms, so the name line can use a
 *  legible Arabic face instead of the Latin-only script font. */
const ARABIC_NAME =
  /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/;

export type CertificateProps = {
  studentName: string;
  courseName: string;
};

const cleanName = (value: string) => value.trim() || "Student";
const cleanCourse = (value: string) => value.trim() || "Course";

function useCertificateFonts() {
  useEffect(() => {
    if (document.getElementById(GOOGLE_FONTS_ID)) return;

    const preconnect = document.createElement("link");
    preconnect.rel = "preconnect";
    preconnect.href = "https://fonts.googleapis.com";

    const preconnectStatic = document.createElement("link");
    preconnectStatic.rel = "preconnect";
    preconnectStatic.href = "https://fonts.gstatic.com";
    preconnectStatic.crossOrigin = "anonymous";

    const stylesheet = document.createElement("link");
    stylesheet.id = GOOGLE_FONTS_ID;
    stylesheet.rel = "stylesheet";
    stylesheet.href = GOOGLE_FONTS_HREF;

    document.head.append(preconnect, preconnectStatic, stylesheet);
  }, []);
}

/**
 * Shrinks the name until it fits the printed line. The same routine runs in the
 * visible preview and in the print-only copy, and re-runs once webfonts settle
 * so a late font swap cannot push the name past the border.
 */
function useFitName(studentName: string): {
  lineRef: RefObject<HTMLDivElement | null>;
  textRef: RefObject<HTMLSpanElement | null>;
} {
  const lineRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const line = lineRef.current;
    const text = textRef.current;
    if (!line || !text) return;

    let cancelled = false;

    const fit = () => {
      if (cancelled) return;

      let size = 56;
      text.style.fontSize = `${size}px`;

      // Measure against the real line width, leaving a couple of pixels so
      // sub-pixel glyph overhang can never touch the edge. A long Arabic or
      // English name is reduced a pixel at a time; the low floor still fits a
      // realistic full name, and the CSS clips as a final safety net.
      const available = Math.max(0, line.clientWidth - 4);
      while (size > 12 && text.offsetWidth > available) {
        size -= 1;
        text.style.fontSize = `${size}px`;
      }
    };

    fit();

    const fonts = document.fonts;
    const onFontsDone = () => fit();
    if (fonts) {
      void fonts.ready.then(onFontsDone).catch(() => undefined);
      fonts.addEventListener?.("loadingdone", onFontsDone);
    }

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(onFontsDone);
    observer?.observe(line);

    return () => {
      cancelled = true;
      observer?.disconnect();
      fonts?.removeEventListener?.("loadingdone", onFontsDone);
    };
  }, [studentName]);

  return { lineRef, textRef };
}

function CertificateArtwork({ studentName, courseName }: CertificateProps) {
  const name = cleanName(studentName);
  const course = cleanCourse(courseName);
  const isArabic = ARABIC_NAME.test(name);
  const { lineRef, textRef } = useFitName(name);

  return (
    <div
      className={`idev-certificate${isArabic ? " idev-certificate--arabic" : ""}`}
      data-certificate
    >
      <div className="idev-certificate__frame" aria-hidden="true" />

      <svg
        className="idev-certificate__corner idev-certificate__corner--tl"
        viewBox="0 0 520 230"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 0H495C400 120 220 200 0 205Z" fill="#1f4a96" />
        <path
          d="M0 205C220 200 400 120 495 0"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          opacity=".6"
        />
        <path
          d="M0 170C200 150 330 80 400 0"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          opacity=".5"
        />
        <path
          d="M0 120C120 100 200 50 255 0"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          opacity=".45"
        />
      </svg>

      <svg
        className="idev-certificate__corner idev-certificate__corner--br"
        viewBox="0 0 520 230"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 0H495C400 120 220 200 0 205Z" fill="#1f4a96" />
        <path
          d="M0 205C220 200 400 120 495 0"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          opacity=".6"
        />
        <path
          d="M0 170C200 150 330 80 400 0"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          opacity=".5"
        />
        <path
          d="M0 120C120 100 200 50 255 0"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          opacity=".45"
        />
      </svg>

      <svg
        className="idev-certificate__shield"
        viewBox="0 0 70 100"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 0H70V75L35 100L0 75Z" fill="#c9473f" />
        <path d="M0 0H70V10H0Z" fill="#1f4a96" />
        <circle cx="35" cy="22" r="13" fill="#1f4a96" />
        <path
          d="M8 42L35 58L62 42V54L35 70L8 54Z M8 62L35 78L62 62V70L35 86L8 70Z"
          fill="#fff"
          opacity=".9"
        />
      </svg>

      <h1>CERTIFICATE</h1>
      <h2>OF ACHIEVEMENT</h2>

      <svg
        className="idev-certificate__ornament"
        viewBox="0 0 180 14"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 7H70M110 7H180" stroke="#1f4a96" strokeWidth="2" />
        <path
          d="M75 7C82 0 88 0 90 7C92 14 98 14 105 7"
          fill="none"
          stroke="#1f4a96"
          strokeWidth="2"
        />
      </svg>

      <div className="idev-certificate__presented">
        THIS CERTIFICATE IS PROUDLY PRESENTED TO
      </div>

      <div
        className="idev-certificate__name"
        ref={lineRef}
        dir={isArabic ? "rtl" : "ltr"}
        lang={isArabic ? "ar" : "en"}
      >
        <span className="idev-certificate__name-text" ref={textRef}>
          {name}
        </span>
      </div>

      <p className="idev-certificate__text">
        Your dedication and enthusiasm in exploring the world of (
        <span className="idev-certificate__course">{course}</span>) are
        commendable. Keep up the great work
      </p>

      <div className="idev-certificate__signature idev-certificate__signature--left">
        <div className="idev-certificate__signature-name">Mustafa Fathy</div>
        <div className="idev-certificate__signature-role">CTO</div>
      </div>

      <img
        className="idev-certificate__seal"
        src={sealImage}
        alt=""
        draggable={false}
      />

      <div className="idev-certificate__signature idev-certificate__signature--right">
        <div className="idev-certificate__signature-name">Ahmed Samir</div>
        <div className="idev-certificate__signature-role">CEO</div>
      </div>

      <div className="idev-certificate__date" aria-hidden="true" />
    </div>
  );
}

/**
 * Adds the page rule only for the duration of the print action. Keeping @page
 * out of the stylesheet means printing another page from the app is untouched.
 */
function addPrintPageRule() {
  document
    .querySelectorAll('style[data-certificate-print-page="true"]')
    .forEach(node => node.remove());

  const style = document.createElement("style");
  style.dataset.certificatePrintPage = "true";
  style.textContent = "@page { size: A4 landscape; margin: 0; }";
  document.head.append(style);
  return style;
}

export type CertificatePrintOptions = {
  studentName?: string;
  courseName?: string;
};

const printableTitle = (options: CertificatePrintOptions) => {
  const parts = [
    cleanName(options.studentName ?? ""),
    cleanCourse(options.courseName ?? ""),
    "Certificate",
  ];
  return parts
    .map(part => part.replace(/[\\/:*?"<>|]+/g, "-").trim())
    .filter(Boolean)
    .join(" - ");
};

/**
 * Opens the browser print dialog with only the certificate on the page.
 * The student can then choose “Save as PDF”.
 */
export async function printCertificate(
  options: CertificatePrintOptions = {}
): Promise<void> {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  // Let webfonts and the seal settle so the printed copy matches the preview.
  await Promise.race([
    document.fonts?.ready ?? Promise.resolve(),
    new Promise<void>(resolve => window.setTimeout(resolve, 2500)),
  ]);

  const printCopy = document.querySelector<HTMLElement>(
    ".idev-certificate-print-portal"
  );
  if (printCopy) {
    await Promise.all(
      Array.from(printCopy.querySelectorAll("img")).map(image =>
        typeof image.decode === "function"
          ? image.decode().catch(() => undefined)
          : Promise.resolve()
      )
    );
  }

  const pageRule = addPrintPageRule();
  const root = document.documentElement;
  const previousTitle = document.title;
  let cleanedUp = false;

  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    root.classList.remove(PRINT_MODE_CLASS);
    pageRule.remove();
    document.title = previousTitle;
    window.removeEventListener("afterprint", cleanup);
  };

  if (options.studentName || options.courseName) {
    document.title = printableTitle(options);
  }

  window.addEventListener("afterprint", cleanup);
  root.classList.add(PRINT_MODE_CLASS);

  // Give the browser a frame to apply the print-only layout before opening the
  // dialog; without this some browsers snapshot the un-scoped page.
  await new Promise<void>(resolve => {
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => resolve())
    );
  });

  try {
    window.print();
  } finally {
    // afterprint is the normal path. This fallback covers browsers that return
    // from print() without firing the event.
    window.setTimeout(cleanup, 1000);
  }
}

/**
 * A pixel-perfect React conversion of the A4 landscape certificate design.
 * The sheet is always laid out at 1123×794 and scaled to the available width,
 * so the layout never reflows on small screens.
 */
export default function Certificate({
  studentName,
  courseName,
}: CertificateProps) {
  useCertificateFonts();

  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const update = () => {
      setScale(frame.clientWidth / 1123);
    };

    update();

    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(frame);

    return () => observer?.disconnect();
  }, []);

  const printCopy =
    typeof document === "undefined"
      ? null
      : createPortal(
          <div
            className="idev-certificate-print-portal"
            aria-hidden="true"
            data-certificate-print-root
          >
            <CertificateArtwork
              studentName={studentName}
              courseName={courseName}
            />
          </div>,
          document.body
        );

  return (
    <>
      <div className="idev-certificate-preview" ref={frameRef}>
        <div
          className="idev-certificate-preview__canvas"
          style={{
            transform: `scale(${scale})`,
            visibility: scale > 0 ? "visible" : "hidden",
          }}
        >
          <CertificateArtwork
            studentName={studentName}
            courseName={courseName}
          />
        </div>
      </div>
      {printCopy}
    </>
  );
}
