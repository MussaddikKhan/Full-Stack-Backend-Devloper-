import { topics, byId } from "../../data/catalog.js";
import { chaptersFor } from "../../data/lessons/index.js";

export const courses = topics.map(({ id, name }) => ({
  id,
  name,
  chapters: chaptersFor(id).map((lesson, index) => {
    const [intro, ...sections] = lesson.body.split(/^## /m);
    const parts = sections.map((section) => {
      const i = section.indexOf("\n");
      return {
        heading: section.slice(0, i),
        text: section.slice(i + 1).trim(),
      };
    });
    const ids = [...lesson.drills.map((q) => q.id), ...lesson.related];
    return {
      ...lesson,
      index,
      subject: name,
      path: "/learn/" + id + "/" + lesson.id,
      intro: intro.trim(),
      parts,
      questions: ids.map((key) => byId.get(key)),
    };
  }),
}));
export const chapters = courses.flatMap((c) => c.chapters);
export const lessonFor = (id) =>
  id && chapters.find((l) => l.questions.some((q) => q?.id === id));
export function articleMatches(term, subject) {
  const tokens = term.trim().toLowerCase().split(/\s+/);
  return chapters.filter(
    (c) =>
      (!subject || c.topic === subject) &&
      tokens.every((word) =>
        [c.subject, c.group, c.branch, c.name, c.title, c.body]
          .join(" ")
          .toLowerCase()
          .includes(word),
      ),
  );
}
