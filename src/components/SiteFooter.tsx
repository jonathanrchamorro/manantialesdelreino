import Link from "next/link";
import { AUTHOR, SITE } from "@/data/books";
import { revealDelay } from "@/lib/reveal";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-about" data-reveal="up">
          <Link href="/" className="brand">
            {SITE.name}
          </Link>
          <p>Libros de estudio bíblico de {AUTHOR.name} para leer en línea y descargar sin costo.</p>
        </div>
        <nav className="footer-links" aria-label="Secciones" data-reveal="up" style={revealDelay(120)}>
          <strong>Secciones</strong>
          <Link href="/#libros">Libros</Link>
          <Link href="/#ensenanzas">Enseñanzas</Link>
          <Link href="/#autor">El autor</Link>
          <Link href="/#contacto">Contacto</Link>
        </nav>
        <div className="footer-links" data-reveal="up" style={revealDelay(240)}>
          <strong>Contacto</strong>
          <a href={AUTHOR.whatsapp.url} target="_blank" rel="noopener noreferrer">
            WhatsApp {AUTHOR.whatsapp.display}
          </a>
          {AUTHOR.emails.map((email) => (
            <a key={email} href={`mailto:${email}`}>
              {email}
            </a>
          ))}
          <a href={AUTHOR.youtube} target="_blank" rel="noopener noreferrer">
            YouTube
          </a>
          <a href={AUTHOR.amazon} target="_blank" rel="noopener noreferrer">
            Amazon
          </a>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>
          © {new Date().getFullYear()} {SITE.name} · {AUTHOR.name}. Todos los derechos reservados por el autor.
        </p>
        <p>Bogotá D.C. · Colombia</p>
      </div>
    </footer>
  );
}
