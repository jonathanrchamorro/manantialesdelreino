import Link from "next/link";
import type { ReactNode } from "react";
import { AUTHOR, AVAILABLE_BOOKS, BOOKS, RECENT_BOOKS, SITE, bookLang } from "@/data/books";
import BookGrid from "@/components/BookGrid";
import HeroSearch from "@/components/HeroSearch";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import VideoGallery from "@/components/VideoGallery";
import { VIDEOS } from "@/data/videos";
import {
  AmazonLogo,
  ArrowRightIcon,
  DownloadIcon,
  GlobeIcon,
  MailIcon,
  MoonIcon,
  ReadIcon,
  WhatsAppLogo,
  YouTubeLogo,
} from "@/components/Icons";

const SPANISH_AVAILABLE = AVAILABLE_BOOKS.filter((b) => bookLang(b) === "es");

const FEATURES: { icon: ReactNode; title: string; text: string }[] = [
  {
    icon: <ReadIcon size={26} />,
    title: "Lectura en línea",
    text: "Cada libro se abre en el navegador, sin instalar nada y sin crear una cuenta.",
  },
  {
    icon: <DownloadIcon size={26} />,
    title: "Descarga gratuita",
    text: "Todos los libros disponibles se descargan en PDF, sin registro y sin costo.",
  },
  {
    icon: <MoonIcon size={26} />,
    title: "Lectura nocturna",
    text: "Un modo con fondo oscuro y letra clara para leer de noche sin cansar la vista.",
  },
  {
    icon: <GlobeIcon size={26} />,
    title: "En varios idiomas",
    text: "Algunos títulos también están disponibles en inglés y en portugués.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="cover-hero" aria-labelledby="hero-title">
          <div className="container cover-hero-grid">
            <div className="cover-hero-text">
              <p className="kicker">Biblioteca digital gratuita</p>
              <h1 id="hero-title">{SITE.name}</h1>
              <p className="cover-hero-lead">
                Libros de estudio bíblico de {AUTHOR.name} para leer en línea y descargar sin costo.
              </p>
              <HeroSearch />
              <blockquote className="cover-hero-verse">
                «El agua que yo le daré será en él una fuente de agua que salte para vida eterna».
                <cite>Juan 4:14</cite>
              </blockquote>
            </div>
            <div className="cover-hero-art">
              <img className="double-arch" src="/img/portada-manantial.jpg" alt="" width={1800} height={1200} />
              <p className="hero-badge">
                <strong>{AVAILABLE_BOOKS.length}</strong>
                libros para leer y descargar gratis
              </p>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="recent-title">
          <div className="container">
            <div className="section-head section-head-row">
              <div>
                <p className="kicker">Novedades</p>
                <h2 id="recent-title">Recién agregados</h2>
              </div>
              <Link href="#libros" className="view-all">
                Ver todos los libros <ArrowRightIcon />
              </Link>
            </div>
            <div className="recent-grid">
              {RECENT_BOOKS.map((book) => (
                <article key={book.slug} className="recent-card">
                  <Link href={`/libros/${book.slug}/`} className="arch-panel" aria-label={book.title}>
                    <img className="arch-backdrop" src={book.cover} alt="" />
                    <img className="arch-cover" src={book.cover} alt={`Portada de ${book.title}`} />
                  </Link>
                  <h3>
                    <Link href={`/libros/${book.slug}/`}>{book.title}</Link>
                  </h3>
                  <p className="recent-meta">
                    {book.year} · {book.pages} páginas
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="libros" className="section section-alt">
          <div className="container">
            <div className="section-head">
              <p className="kicker">Biblioteca</p>
              <h2>Todos los libros</h2>
              <p>
                {AVAILABLE_BOOKS.length} libros disponibles para leer en línea o descargar en PDF, sin registro y sin
                costo. Algunos también en inglés y portugués.
              </p>
            </div>
            <BookGrid books={BOOKS} />
          </div>
        </section>

        <section className="section" aria-labelledby="features-title">
          <div className="container features-grid">
            <div className="features-art" aria-hidden="true">
              <div className="book-fan">
                {SPANISH_AVAILABLE.slice(0, 3).map((book) => (
                  <img key={book.slug} src={book.cover} alt="" />
                ))}
              </div>
            </div>
            <div>
              <div className="section-head">
                <p className="kicker">Para el lector</p>
                <h2 id="features-title">Una biblioteca abierta para todos</h2>
              </div>
              <ul className="feature-list">
                {FEATURES.map((feature) => (
                  <li key={feature.title}>
                    <span className="feature-icon">{feature.icon}</span>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="ensenanzas" className="section section-alt">
          <div className="container">
            <div className="section-head section-head-row">
              <div>
                <p className="kicker">Enseñanzas</p>
                <h2>Enseñanzas en video</h2>
                <p>Exposiciones de la Palabra publicadas en el canal de YouTube del autor.</p>
              </div>
              <a href={AUTHOR.youtube} className="view-all" target="_blank" rel="noopener noreferrer">
                Ver todas en YouTube <ArrowRightIcon />
              </a>
            </div>
            <VideoGallery videos={VIDEOS} />
          </div>
        </section>

        <section id="autor" className="section">
          <div className="container author-grid">
            <figure className="portrait">
              <img src={AUTHOR.photo} alt={`Retrato de ${AUTHOR.name}`} width={872} height={1028} />
            </figure>
            <div className="author-text">
              <p className="kicker">Sobre el autor</p>
              <h2 className="author-name">{AUTHOR.name}</h2>
              <p className="author-bio">{AUTHOR.bio}</p>
              <div className="hero-actions">
                <Link href="#libros" className="btn btn-primary">
                  Ver los libros
                </Link>
                <a href={AUTHOR.youtube} className="btn btn-outline" target="_blank" rel="noopener noreferrer">
                  <YouTubeLogo size={20} />
                  Canal de YouTube
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="contacto" className="contact-band" aria-labelledby="contact-title">
          <div className="container">
            <div className="section-head">
              <p className="kicker">Contacto</p>
              <h2 id="contact-title">Más del autor</h2>
              <p>Enseñanzas en video, libros impresos y un canal directo para escribirle.</p>
            </div>
            <div className="contact-grid">
              <a className="contact-card" href={AUTHOR.youtube} target="_blank" rel="noopener noreferrer">
                <span className="contact-icon">
                  <YouTubeLogo />
                </span>
                <strong>YouTube</strong>
                <span>Canal de {AUTHOR.name}</span>
              </a>
              <a className="contact-card" href={AUTHOR.amazon} target="_blank" rel="noopener noreferrer">
                <span className="contact-icon">
                  <AmazonLogo />
                </span>
                <strong>Amazon</strong>
                <span>Página de autor y libros impresos</span>
              </a>
              <a className="contact-card" href={AUTHOR.whatsapp.url} target="_blank" rel="noopener noreferrer">
                <span className="contact-icon contact-icon-whatsapp">
                  <WhatsAppLogo />
                </span>
                <strong>WhatsApp</strong>
                <span>{AUTHOR.whatsapp.display}</span>
              </a>
              <div className="contact-card">
                <span className="contact-icon contact-icon-mail">
                  <MailIcon />
                </span>
                <strong>Correo</strong>
                {AUTHOR.emails.map((email) => (
                  <a key={email} href={`mailto:${email}`}>
                    {email}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
