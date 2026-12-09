import Link from "next/link";
import type { Book } from "@/data/books";
import { DownloadIcon, ReadIcon } from "./Icons";

type Props = {
  book: Book;
  // Round icon buttons with a tooltip, for the library cards; the book page keeps the labeled buttons.
  compact?: boolean;
};

export default function BookActions({ book, compact = false }: Props) {
  if (!book.pdf) return null;
  const readHref = `/libros/${book.slug}/leer/`;

  if (compact) {
    return (
      <>
        <Link
          href={readHref}
          className="icon-btn icon-btn-primary"
          aria-label={`Leer en línea: ${book.title}`}
          data-tip="Leer en línea"
        >
          <ReadIcon />
        </Link>
        <a
          href={book.pdf}
          download
          className="icon-btn"
          aria-label={`Descargar PDF: ${book.title}`}
          data-tip="Descargar PDF"
        >
          <DownloadIcon />
        </a>
      </>
    );
  }

  return (
    <>
      <Link href={readHref} className="btn btn-primary">
        <ReadIcon /> Leer en línea
      </Link>
      <a href={book.pdf} download className="btn btn-outline">
        <DownloadIcon /> Descargar PDF
      </a>
    </>
  );
}
