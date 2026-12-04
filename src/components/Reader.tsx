"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, MoonIcon } from "@/components/Icons";
import { currentTheme } from "@/lib/theme";

type Props = { slug: string; title: string; pdf: string };

type ViewerOptions = { set: (name: string, value: unknown) => void };

const NIGHT_STORAGE_KEY = "reader:night";

// Night reading uses PDF.js "page colors": the paper becomes the background color, text and lines take
// the foreground color, and images are toned between both, so any book can be read light on dark.
const NIGHT_PAGE = { background: "#181d26", foreground: "#e1e5eb" };

// PDF.js viewer themes: 1 = light, 2 = dark.
const VIEWER_LIGHT = 1;
const VIEWER_DARK = 2;

function readNightPreference(): boolean {
  try {
    return window.localStorage.getItem(NIGHT_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function saveNightPreference(night: boolean) {
  try {
    window.localStorage.setItem(NIGHT_STORAGE_KEY, night ? "1" : "0");
  } catch {
    /* storage unavailable: the choice still applies for this visit */
  }
}

// The official PDF.js viewer (vendored in public/pdfjs) provides thumbnails, search,
// zoom, rotation, print and download, and remembers the last page of each book.
export default function Reader({ slug, title, pdf }: Props) {
  // null until the browser preference is read; the viewer only starts after that.
  const [night, setNight] = useState<boolean | null>(null);
  const nightRef = useRef(false);
  const [viewerRun, setViewerRun] = useState(0);

  useEffect(() => {
    // PDF.js announces itself on the parent page ("webviewerloaded") before it starts, which lets us
    // configure it without touching the vendored files: Spanish interface, no annotation editing
    // tools, and the page colors of the current reading mode.
    const configure = (event: Event) => {
      const options = (event as CustomEvent).detail?.source?.PDFViewerApplicationOptions as ViewerOptions | undefined;
      if (!options) return;
      const isNight = nightRef.current;
      options.set("disablePreferences", true);
      options.set("localeProperties", { lang: "es-ES" });
      options.set("annotationEditorMode", -1);
      options.set("forcePageColors", isNight);
      options.set("pageColorsBackground", NIGHT_PAGE.background);
      options.set("pageColorsForeground", NIGHT_PAGE.foreground);
      options.set("viewerCssTheme", isNight || currentTheme() === "dark" ? VIEWER_DARK : VIEWER_LIGHT);
    };
    document.addEventListener("webviewerloaded", configure);
    const saved = readNightPreference();
    nightRef.current = saved;
    setNight(saved);
    return () => document.removeEventListener("webviewerloaded", configure);
  }, []);

  const toggleNight = () => {
    const next = !nightRef.current;
    nightRef.current = next;
    saveNightPreference(next);
    setNight(next);
    // Page colors are fixed when the viewer starts, so it restarts; PDF.js reopens the same page.
    setViewerRun((run) => run + 1);
  };

  const viewer = `/pdfjs/web/viewer.html?file=${encodeURIComponent(pdf)}`;
  return (
    <div className="reader">
      <div className="reader-bar">
        <div className="reader-title">
          <Link href={`/libros/${slug}/`} aria-label="Volver al libro">
            <ArrowLeftIcon size={20} />
          </Link>
          <strong>{title}</strong>
        </div>
        <button
          type="button"
          className="night-toggle"
          aria-pressed={night === true}
          onClick={toggleNight}
          disabled={night === null}
          aria-label="Lectura nocturna"
          title="Leer con fondo oscuro y letra clara"
        >
          <MoonIcon /> <span className="hide-sm">Lectura nocturna</span>
        </button>
      </div>
      {night === null ? (
        <div className="reader-frame" />
      ) : (
        <iframe key={viewerRun} className="reader-frame" src={viewer} title={`Leer ${title}`} allowFullScreen />
      )}
    </div>
  );
}
