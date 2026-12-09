import Link from "next/link";
import { SITE } from "@/data/books";
import ThemeToggle from "./ThemeToggle";

// On the home page the header lies over the red hero (overlay); on other pages it has its own red band.
export default function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  return (
    <header className={overlay ? "site-header site-header-overlay" : "site-header"}>
      <div className="container">
        <Link href="/" className="brand">
          {SITE.name}
        </Link>
        <nav className="nav" aria-label="Principal">
          <Link href="/#libros">Libros</Link>
          <Link href="/#ensenanzas">Enseñanzas</Link>
          <Link href="/#autor">El autor</Link>
          <Link href="/#contacto">Contacto</Link>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
