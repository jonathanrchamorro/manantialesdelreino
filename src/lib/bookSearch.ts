import type { Book } from "@/data/books";

// The hero search box and the library grid live in different components; this browser event
// carries the query from one to the other.
export const BOOK_SEARCH_EVENT = "book-search";

export function requestBookSearch(query: string): void {
  window.dispatchEvent(new CustomEvent<string>(BOOK_SEARCH_EVENT, { detail: query }));
  document.getElementById("libros")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Lowercase and without accents, so "profecia" finds "profecía". */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** True when every word of the query appears in the title, subtitle, summary or chapters. */
export function bookMatches(book: Book, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalize([book.title, book.subtitle ?? "", book.summary, ...book.chapters].join(" "));
  return words.every((word) => haystack.includes(word));
}
