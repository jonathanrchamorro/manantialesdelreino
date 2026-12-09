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
  let index = 0;
  const piece = (content: string): ReactNode => {
    const i = index++;
    return (
      <span key={i} className="rw" style={{ "--i": i } as CSSProperties}>
        <span>{content}</span>
      </span>
    );
  };

  return (
    <span data-reveal="words" style={{ ...revealDelay(delay), "--step": `${STEP_MS[by]}ms` } as CSSProperties}>
      {text.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          {by === "word" ? piece(word) : <span className="rw-word">{[...word].map((ch) => piece(ch))}</span>}
        </Fragment>
      ))}
    </span>
  );
}
