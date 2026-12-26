import {
  annotations,
  springTypes,
  springTerms,
  springMethods,
} from "./spring.js";
import concepts from "./concepts.js";
import { types, interfaces, methods } from "./java.js";

export const glossary = new Map();
for (const [kind, entries] of [
  ["Java class", types],
  ["Java interface", interfaces],
  ["Method", methods],
  ["Concept", concepts],
  ["Annotation", annotations],
  ["Framework type", springTypes],
  ["Method", springMethods],
  ["Concept", springTerms],
]) {
  for (const [term, meaning] of Object.entries(entries))
    glossary.set(term, { kind, meaning });
}

// Longest first, so “future.join()” is one unit. Leave words like “get” alone.
const names = [...glossary.keys()]
  .sort((a, b) => b.length - a.length)
  .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|");
const call = /\b(?:[a-zA-Z_$]\w*\.)*[a-z]\w*\([^()\n]{0,52}\)/.source;
const notation = /\b[A-Z]\w*::\w+|\b\w*[a-z][A-Z]\w*(?:\.\w+)?\b/.source;
const matcher = new RegExp(
  call + "|(?<![\\w.])(?:" + names + ")(?![\\w(]|\\.\\w|::)|" + notation,
  "g",
);

export function tokens(text) {
  const pieces = [];
  let end = 0;
  for (const hit of text.matchAll(matcher)) {
    if (end < hit.index) pieces.push(text.slice(end, hit.index));
    const value = hit[0];
    pieces.push({ value, entry: glossary.get(value) });
    end = hit.index + value.length;
  }
  if (end < text.length) pieces.push(text.slice(end));
  return pieces;
}
