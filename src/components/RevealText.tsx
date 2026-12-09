import { Fragment, type CSSProperties, type ReactNode } from "react";
import { revealDelay } from "@/lib/reveal";

type Props = {
  text: string;
  // "word" for headings; "char" for short decorative text, letter by letter.
  by?: "word" | "char";
  // Milliseconds before the first piece starts rising.
  delay?: number;
};

const STEP_MS = { word: 45, char: 30 };

// Splits a text into pieces that rise one after another from behind an invisible edge when the text
// scrolls into view (the animation lives in globals.css under "Reveal on scroll").
export default function RevealText({ text, by = "word", delay = 0 }: Props) {
  const words = text.split(" ");
  // Index of each word's first piece: pieces are numbered left to right across the whole text.
  const firstPiece = words.map((_, w) => (by === "word" ? w : words.slice(0, w).join("").length));

  const piece = (content: string, i: number): ReactNode => (
    <span key={i} className="rw" style={{ "--i": i } as CSSProperties}>
      <span>{content}</span>
    </span>
  );

  return (
    <span data-reveal="words" style={{ ...revealDelay(delay), "--step": `${STEP_MS[by]}ms` } as CSSProperties}>
      {words.map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          {by === "word" ? (
            piece(word, firstPiece[w])
          ) : (
            <span className="rw-word">{[...word].map((ch, c) => piece(ch, firstPiece[w] + c))}</span>
          )}
        </Fragment>
      ))}
    </span>
  );
}
