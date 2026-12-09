"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { type Book, type BookLang, LANGUAGES, bookLang } from "@/data/books";
import { BOOK_SEARCH_EVENT, bookMatches } from "@/lib/bookSearch";
import { revealDelay } from "@/lib/reveal";
import BookActions from "./BookActions";
import { SearchIcon } from "./Icons";

type Filter = "all" | BookLang;

function searchStatus(count: number, query: string): string {
  if (count === 0) return `Ningún libro coincide con «${query}».`;
  if (count === 1) return `1 libro coincide con «${query}».`;
  return `${count} libros coinciden con «${query}».`;
}

export default function BookGrid({ books }: { books: Book[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    // A search typed in the hero arrives as an event, or as ?q= when the page was reloaded.
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) {
      setQuery(initial);
      // Drop ?q= once read, so clearing the search and reloading shows every book.
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    }
    const onSearch = (event: Event) => {
      setQuery((event as CustomEvent<string>).detail);
      setFilter("all");
    };
    window.addEventListener(BOOK_SEARCH_EVENT, onSearch);
    return () => window.removeEventListener(BOOK_SEARCH_EVENT, onSearch);
  }, []);

  const options: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "Todos", count: books.length },
    ...LANGUAGES.map((l) => ({
      value: l.code,
      label: l.label,
      count: books.filter((b) => bookLang(b) === l.code).length,
    })).filter((o) => o.count > 0),
  ];
  const trimmed = query.trim();
  const visible = books.filter((b) => (filter === "all" || bookLang(b) === filter) && bookMatches(b, trimmed));
  const clear = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <>
      <div className="library-toolbar" data-reveal="up" style={revealDelay(200)}>
        <div className="book-filter" role="group" aria-label="Filtrar libros por idioma">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              className="filter-chip"
              aria-pressed={filter === o.value}
              onClick={() => setFilter(o.value)}
            >
              {o.label}
              <span className="filter-count">{o.count}</span>
            </button>
          ))}
        </div>
        <div className="library-search">
          <SearchIcon />
          <label htmlFor="library-search-input" className="sr-only">
            Buscar en la biblioteca
          </label>
          <input
            id="library-search-input"
            type="search"
            placeholder="Buscar en la biblioteca"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>
      <p className="search-status" aria-live="polite">
        {trimmed && searchStatus(visible.length, trimmed)}
      </p>
      {visible.length === 0 ? (
        <div className="search-empty">
          <button type="button" className="btn btn-outline" onClick={clear}>
            Ver todos los libros
          </button>
        </div>
      ) : (
        <div className="book-grid">
          {visible.map((book, i) => {
            const lang = LANGUAGES.find((l) => l.code === bookLang(book));
            return (
              // Cards entering together appear one after another, left to right along a row of five.
              <article key={book.slug} className="book-card" data-reveal="up" style={revealDelay((i % 5) * 80)}>
                <Link href={`/libros/${book.slug}/`} className="book-cover-link" aria-label={book.title}>
                  <img src={book.cover} alt={`Portada de ${book.title}`} loading="lazy" />
                  {!book.pdf && <span className="badge">Próximamente</span>}
                  {book.pdf && bookLang(book) !== "es" && <span className="badge badge-lang">{lang?.label}</span>}
                </Link>
                <h3>
                  <Link href={`/libros/${book.slug}/`}>{book.title}</Link>
                </h3>
                {book.subtitle && <p className="book-sub">{book.subtitle}</p>}
                {book.pdf && (
                  <p className="book-meta">
                    {book.year} · {book.pages} páginas · PDF
                  </p>
                )}
                <div className="book-actions">
                  <BookActions book={book} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
