import Link from "next/link";
import { AUTHOR, AVAILABLE_BOOKS, BOOKS, RECENT_BOOKS, SITE, bookLang } from "@/data/books";
import BookGrid from "@/components/BookGrid";
import HeroSearch from "@/components/HeroSearch";
import RevealText from "@/components/RevealText";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import VideoGallery from "@/components/VideoGallery";
import { VIDEOS } from "@/data/videos";
import { AmazonLogo, ArrowRightIcon, MailIcon, WhatsAppLogo, YouTubeLogo } from "@/components/Icons";
import { revealDelay } from "@/lib/reveal";

const SPANISH_AVAILABLE = AVAILABLE_BOOKS.filter((b) => bookLang(b) === "es");
// The three newest books lean in the hero; three others fan out next to the reader features.
const HERO_BOOKS = RECENT_BOOKS.slice(0, 3);
const FAN_BOOKS = SPANISH_AVAILABLE.filter((b) => !HERO_BOOKS.some((h) => h.slug === b.slug)).slice(0, 3);

const FEATURES: { title: string; text: string }[] = [
  {
    title: "Lectura en línea",
    text: "Cada libro se abre en el navegador, sin instalar nada y sin crear una cuenta.",
  },
  {
    title: "Descarga gratuita",
    text: "Todos los libros disponibles se descargan en PDF, sin registro y sin costo.",
  },
  {
    title: "Lectura nocturna",
    text: "Un modo con fondo oscuro y letra clara para leer de noche sin cansar la vista.",
  },
  {
    title: "En varios idiomas",
    text: "Algunos títulos también están disponibles en inglés y en portugués.",
  },
];

const [MAIN_EMAIL, ...OTHER_EMAILS] = AUTHOR.emails;

export default function Home() {
  return (
    <>
      <SiteHeader overlay />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero-inner">
            <p className="hero-kicker" data-reveal="up">
              Biblioteca digital gratuita
            </p>
            <h1 id="hero-title">
              <RevealText text={SITE.name} delay={120} />
            </h1>
            <p className="hero-lead" data-reveal="up" style={revealDelay(380)}>
              {AVAILABLE_BOOKS.length} libros de estudio bíblico de {AUTHOR.name} para leer en línea y descargar sin
              costo.
            </p>
            <div className="hero-search-slot" data-reveal="up" style={revealDelay(480)}>
              <HeroSearch />
            </div>
            <div className="hero-covers" data-reveal="covers">
              {HERO_BOOKS.map((book) => (
                <Link key={book.slug} href={`/libros/${book.slug}/`} className="hero-cover">
                  <img src={book.cover} alt={`Portada de ${book.title}`} />
                </Link>
              ))}
            </div>
            <div className="hero-cta" data-reveal="up" style={revealDelay(900)}>
              <Link href="#libros" className="btn btn-light btn-dot">
                Ver todos los libros
              </Link>
            </div>
          </div>
        </section>

        <section id="libros" className="section" aria-labelledby="library-title">
          <div className="container">
            <div className="section-head">
              <p className="kicker" data-reveal="up">
                Biblioteca
              </p>
              <h2 id="library-title" className="display">
                <RevealText text="Todos los libros" />
              </h2>
              <p data-reveal="up" style={revealDelay(150)}>
                {AVAILABLE_BOOKS.length} libros disponibles para leer en línea o descargar en PDF, sin registro y sin
                costo. Algunos también en inglés y portugués.
              </p>
            </div>
            <BookGrid books={BOOKS} />
          </div>
        </section>

        <section className="section" aria-labelledby="recent-title">
          <div className="container">
            <div className="section-head">
              <p className="kicker" data-reveal="up">
                Novedades
              </p>
              <h2 id="recent-title" className="display">
                <RevealText text="Recién agregados" />
              </h2>
            </div>
            <ul className="recent-rows">
              {RECENT_BOOKS.map((book) => (
                <li key={book.slug} className="recent-row" data-reveal="up">
                  <img className="recent-cover" src={book.cover} alt="" loading="lazy" />
                  <h3>
                    <Link href={`/libros/${book.slug}/`} className="recent-link">
                      {book.title}
                    </Link>
                  </h3>
                  <div className="recent-text">
                    <p className="recent-summary">{book.summary}</p>
                    {book.pdf && (
                      <p className="recent-meta">
                        {book.year} · {book.pages} páginas
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="verse-band" aria-label="Versículo">
          <div className="container verse-inner">
            <blockquote>
              <p>
                <RevealText text="«El agua que yo le daré será en él una fuente de agua que salte para vida eterna»." />
              </p>
              <cite data-reveal="up" style={revealDelay(500)}>
                Juan 4:14
              </cite>
            </blockquote>
            <img
              className="verse-photo"
              src="/img/portada-manantial.jpg"
              alt=""
              width={1800}
              height={1200}
              loading="lazy"
              data-reveal="image"
            />
          </div>
        </section>

        <section className="section" aria-labelledby="features-title">
          <div className="container">
            <div className="section-head">
              <p className="kicker" data-reveal="up">
                Para el lector
              </p>
              <h2 id="features-title" className="display">
                <RevealText text="Una biblioteca abierta para todos" />
              </h2>
            </div>
            <div className="features-grid">
              <ol className="feature-list">
                {FEATURES.map((feature) => (
                  <li key={feature.title}>
                    <h3>
                      <RevealText text={feature.title} />
                    </h3>
                    <p data-reveal="up" style={revealDelay(150)}>
                      {feature.text}
                    </p>
                  </li>
                ))}
              </ol>
              <div className="features-art" aria-hidden="true" data-reveal="image">
                <div className="book-fan">
                  {FAN_BOOKS.map((book) => (
                    <img key={book.slug} src={book.cover} alt="" loading="lazy" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="ensenanzas" className="section section-tint" aria-labelledby="videos-title">
          <div className="container">
            <div className="section-head section-head-row">
              <div>
                <p className="kicker" data-reveal="up">
                  Enseñanzas
                </p>
                <h2 id="videos-title" className="display">
                  <RevealText text="Enseñanzas en video" />
                </h2>
                <p data-reveal="up" style={revealDelay(150)}>
                  Exposiciones de la Palabra publicadas en el canal de YouTube del autor.
                </p>
              </div>
              <a
                href={AUTHOR.youtube}
                className="view-all"
                target="_blank"
                rel="noopener noreferrer"
                data-reveal="up"
                style={revealDelay(250)}
              >
                Ver todas en YouTube <ArrowRightIcon />
              </a>
            </div>
            <div data-reveal="up">
              <VideoGallery videos={VIDEOS} />
            </div>
          </div>
        </section>

        <section id="autor" className="section about" aria-labelledby="about-title">
          <div className="container">
            <div className="about-head">
              <p className="kicker" data-reveal="up">
                Sobre el autor
              </p>
              <h2 id="about-title" className="display">
                <RevealText text="Estudioso y expositor de la Palabra de Dios" />
              </h2>
            </div>
            <div className="about-grid">
              <figure className="portrait" data-reveal="image">
                <img src={AUTHOR.photo} alt={`Retrato de ${AUTHOR.name}`} width={872} height={1028} />
              </figure>
              <div className="about-text" data-reveal="up" style={revealDelay(150)}>
                <p className="about-name">{AUTHOR.name}</p>
                <p className="about-bio">{AUTHOR.bio}</p>
                <div className="actions">
                  <Link href="#libros" className="btn btn-primary btn-dot">
                    Ver los libros
                  </Link>
                  <a href={AUTHOR.youtube} className="btn btn-outline" target="_blank" rel="noopener noreferrer">
                    <YouTubeLogo size={20} />
                    Canal de YouTube
                  </a>
                </div>
              </div>
            </div>
          </div>
          <p className="about-signature" aria-hidden="true">
            <RevealText text={AUTHOR.name} by="char" delay={150} />
          </p>
        </section>

        <section id="contacto" className="section contact" aria-labelledby="contact-title">
          <div className="container">
            <div className="section-head">
              <p className="kicker" data-reveal="up">
                Contacto
              </p>
              <h2 id="contact-title" className="display">
                <RevealText text="Escríbale al autor" />
              </h2>
              <p data-reveal="up" style={revealDelay(150)}>
                Enseñanzas en video, libros impresos y un canal directo para escribirle.
              </p>
            </div>
            <div data-reveal="wipe">
              <a className="contact-email" href={`mailto:${MAIN_EMAIL}`}>
                {MAIN_EMAIL}
              </a>
            </div>
            <ul className="contact-list">
              <li data-reveal="up">
                <a href={AUTHOR.whatsapp.url} target="_blank" rel="noopener noreferrer">
                  <span className="contact-icon contact-icon-whatsapp">
                    <WhatsAppLogo size={24} />
                  </span>
                  <span className="contact-label">
                    <strong>WhatsApp</strong>
                    <span>{AUTHOR.whatsapp.display}</span>
                  </span>
                  <ArrowRightIcon />
                </a>
              </li>
              <li data-reveal="up" style={revealDelay(100)}>
                <a href={AUTHOR.youtube} target="_blank" rel="noopener noreferrer">
                  <span className="contact-icon">
                    <YouTubeLogo size={24} />
                  </span>
                  <span className="contact-label">
                    <strong>YouTube</strong>
                    <span>Canal de {AUTHOR.name}</span>
                  </span>
                  <ArrowRightIcon />
                </a>
              </li>
              <li data-reveal="up" style={revealDelay(200)}>
                <a href={AUTHOR.amazon} target="_blank" rel="noopener noreferrer">
                  <span className="contact-icon">
                    <AmazonLogo size={24} />
                  </span>
                  <span className="contact-label">
                    <strong>Amazon</strong>
                    <span>Página de autor y libros impresos</span>
                  </span>
                  <ArrowRightIcon />
                </a>
              </li>
              {OTHER_EMAILS.map((email, i) => (
                <li key={email} data-reveal="up" style={revealDelay(300 + i * 100)}>
                  <a href={`mailto:${email}`}>
                    <span className="contact-icon">
                      <MailIcon size={24} />
                    </span>
                    <span className="contact-label">
                      <strong>Correo</strong>
                      <span>{email}</span>
                    </span>
                    <ArrowRightIcon />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
