import type { Metadata, Viewport } from "next";
import { Inter, Jost, Lora } from "next/font/google";
import { AUTHOR, SITE } from "@/data/books";
import { themeInitScript } from "@/lib/theme";
import WhatsAppButton from "@/components/WhatsAppButton";
import "./globals.css";

const lora = Lora({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-lora" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter" });
const jost = Jost({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-jost" });

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} · Libros de ${AUTHOR.name}`,
    template: `%s · ${SITE.name}`,
  },
  description: `Libros de ${AUTHOR.name} para leer en línea y descargar. ${AUTHOR.bio}`,
};

export const viewport: Viewport = {
  // Matches the header, which is dark in both themes.
  themeColor: "#1f2024",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${lora.variable} ${inter.variable} ${jost.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
