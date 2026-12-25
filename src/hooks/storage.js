import { byId } from "../data/catalog.js";

const previousIds = [
  "encapsulation",
  "dispatch",
  "hash",
  "string",
  "exceptions",
  "streams",
  "record",
  "increment",
  "request",
  "inject",
  "validation",
  "jwt",
  "nplus",
  "transaction",
  "normalize",
  "left",
  "index",
  "copy",
  "second",
  null,
  null,
  null,
  null,
  null,
  null,
  "kafka",
  "redis",
  "partial",
  "cloud",
  "micro",
  "intro",
  "intern",
  "wallet",
  "library",
  "refactor",
  "ratings",
];
export const storageKey = "prepare-v1";
export function readProgress(storage) {
  const current = storage.getItem(storageKey);
  const data = JSON.parse(current || storage.getItem("prepdesk1") || "{}");
  const convert = (id) => (current ? id : previousIds[id]);
  const valid = (ids) => [
    ...new Set((ids || []).map(convert).filter((id) => byId.has(id))),
  ];
  const notes = Object.fromEntries(
    Object.entries(data.notes || {})
      .map(([id, text]) => [convert(id), text])
      .filter(([id, text]) => byId.has(id) && typeof text === "string"),
  );
  return { saved: valid(data.saved), done: valid(data.done), notes };
}
