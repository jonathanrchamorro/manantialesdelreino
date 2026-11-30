"use client";

import { useState } from "react";
import Link from "next/link";
import { type Book, type BookLang, LANGUAGES, bookLang } from "@/data/books";
import BookActions from "./BookActions";

type Filter = "all" | BookLang;

export default function BookGrid({ books }: { books: Book[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const options: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "Todos", count: books.length },
    ...LANGUAGES.map((l) => ({
      value: l.code,
      label: l.label,
      count: books.filter((b) => bookLang(b) === l.code).length,
    })).filter((o) => o.count > 0),
  ];
  const visible = filter === "all" ? books : books.filter((b) => bookLang(b) === filter);

  return (
    <>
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
      <div className="book-grid">
        {visible.map((book) => {
          const lang = LANGUAGES.find((l) => l.code === bookLang(book));
          return (
            <article key={book.slug} className="book-card">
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
    </>
  );
}
