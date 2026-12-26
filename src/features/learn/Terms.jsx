import { Children, useId, useRef } from "react";
import { glossary, tokens } from "../../data/glossary/index.js";
import "../../styles/terms.css";

function Term({ word, entry }) {
  const id = useId();
  const trigger = useRef(null);
  function position(event) {
    if (event.newState !== "open") return;
    const note = event.currentTarget;
    const box = trigger.current.getBoundingClientRect();
    const left = Math.max(
      12,
      Math.min(
        box.left,
        document.documentElement.clientWidth - note.offsetWidth - 12,
      ),
    );
    const below = box.bottom + 9;
    const top =
      below + note.offsetHeight < innerHeight - 12
        ? below
        : Math.max(12, box.top - note.offsetHeight - 9);
    note.style.left = left + "px";
    note.style.top = top + "px";
  }
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="button term"
        popoverTarget={id}
        title={"Explain " + word}
        data-kind={entry.kind}
      >
        {word}
      </button>
      <span
        className="term-note"
        popover="auto"
        role="note"
        id={id}
        onToggle={position}
      >
        <span className="term-heading">{entry.kind}</span>
        <strong>{word}</strong>
        {entry.meaning}
      </span>
    </>
  );
}

export function InlineCode({ children }) {
  const entry = glossary.get(children);
  return entry ? (
    <Term word={children} entry={entry} />
  ) : (
    <code>{children}</code>
  );
}

export default function Terms({ children }) {
  return Children.map(children, (child) => {
    if (typeof child !== "string") return child;
    return tokens(child).map((piece, i) => {
      if (typeof piece === "string") return piece;
      if (piece.entry)
        return <Term key={i} word={piece.value} entry={piece.entry} />;
      return <code key={i}>{piece.value}</code>;
    });
  });
}
