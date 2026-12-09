import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AUTHOR, BOOKS, LANGUAGES, bookLang, getBook, getEditions } from "@/data/books";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BookActions from "@/components/BookActions";
import RevealText from "@/components/RevealText";
import { ArrowLeftIcon } from "@/components/Icons";
import { revealDelay } from "@/lib/reveal";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return BOOKS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const book = getBook((await params).slug);
  return book ? { title: book.title, description: book.summary } : {};
}

export default async function BookPage({ params }: { params: Promise<Params> }) {
  const book = getBook((await params).slug);
  if (!book) notFound();
  const editions = getEditions(book);
  const langLabel = (b: typeof book) => LANGUAGES.find((l) => l.code === bookLang(b))?.label;

  return (
    <>
      <SiteHeader />
      <main className="section">
        <div className="container">
          <Link href="/#libros" className="back-link">
            <ArrowLeftIcon /> Todos los libros
          </Link>
          <div className="detail-grid">
            <div className="detail-cover" data-reveal="image">
              <img src={book.cover} alt={`Portada de ${book.title}`} />
            </div>
            <div className="detail-text">
              <p className="kicker" data-reveal="up">
                {AUTHOR.name}
              </p>
              <h1>
                <RevealText text={book.title} delay={100} />
              </h1>
              {book.subtitle && (
                <p className="detail-sub" data-reveal="up" style={revealDelay(300)}>
                  {book.subtitle}
                </p>
              )}
              {editions.length > 1 && (
                <nav
                  className="editions"
                  aria-label="Ediciones en otros idiomas"
                  data-reveal="up"
                  style={revealDelay(350)}
                >
                  <span>Disponible en:</span>
                  {editions.map((e) =>
                    e.slug === book.slug ? (
                      <b key={e.slug} aria-current="page">
                        {langLabel(e)}
                      </b>
                    ) : (
                      <Link key={e.slug} href={`/libros/${e.slug}/`}>
                        {langLabel(e)}
                      </Link>
                    ),
                  )}
                </nav>
              )}
              {book.pdf && (
                <div className="facts" data-reveal="up" style={revealDelay(350)}>
                  <span>
                    Año <b>{book.year}</b>
                  </span>
                  <span>
                    Páginas <b>{book.pages}</b>
                  </span>
                  {book.isbn && (
                    <span>
                      ISBN <b>{book.isbn}</b>
                    </span>
                  )}
                </div>
              )}
              <p className="detail-summary" data-reveal="up" style={revealDelay(400)}>
                {book.summary}
              </p>
              {!book.pdf && (
                <p className="coming-soon" data-reveal="up">
                  Próximamente disponible para leer y descargar.
                </p>
              )}
              {book.epigraph && (
                <blockquote className="epigraph" data-reveal="up">
                  «{book.epigraph.text}»<cite>{book.epigraph.reference}</cite>
                </blockquote>
              )}
              {book.pdf && (
                <div className="hero-actions" data-reveal="up" style={revealDelay(450)}>
                  <BookActions book={book} />
                </div>
              )}
              {book.chapters.length > 0 && (
                <section className="toc" aria-labelledby="toc-title" data-reveal="up">
                  <h2 id="toc-title">Contenido</h2>
                  <ol>
                    {book.chapters.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ol>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
