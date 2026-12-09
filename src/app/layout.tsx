import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Mona_Sans } from "next/font/google";
import { AUTHOR, SITE } from "@/data/books";
import { themeInitScript } from "@/lib/theme";
import { revealInitScript } from "@/lib/reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import "./globals.css";

// Instrument Serif for display text, Mona Sans for everything else.
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});
const monaSans = Mona_Sans({ subsets: ["latin"], variable: "--font-mona-sans" });

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} · Libros de ${AUTHOR.name}`,
    template: `%s · ${SITE.name}`,
  },
  description: `Libros de ${AUTHOR.name} para leer en línea y descargar. ${AUTHOR.bio}`,
};

export const viewport: Viewport = {
  // Matches the top of the emerald header.
  themeColor: "#073a33",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${instrumentSerif.variable} ${monaSans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: revealInitScript }} />
      </head>
      <body>
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
