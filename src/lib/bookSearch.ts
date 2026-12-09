import type { Book } from "@/data/books";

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
