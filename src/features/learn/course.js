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
// Keep old URLs, saved questions and subject filters. Teach security after persistence.
const sequence = [
  "Core Java",
  "Spring Core",
  "Spring Boot",
  "JPA",
  "Hibernate",
  "Spring Security",
  "Spring AI",
  "Low Level Design",
  "SQL",
];
export function stage(lesson) {
  if (lesson.topic === "spring")
    return ["Spring Core", "Spring Security"].includes(lesson.group)
      ? lesson.group
      : "Spring Boot";
  if (lesson.topic === "jpa")
    return lesson.group.startsWith("Hibernate") ? "Hibernate" : "JPA";
  return lesson.subject;
}
export const chapters = courses
  .flatMap((c) => c.chapters)
  .toSorted((a, b) => sequence.indexOf(stage(a)) - sequence.indexOf(stage(b)));
export const backendPath = sequence.slice(1, 6).map((name) => ({
  name,
  path: chapters.find((l) => stage(l) === name).path,
}));
// A question can appear in more than one lesson. Use its first teaching context.
const byQuestion = new Map();
for (const chapter of chapters) {
  for (const q of chapter.questions)
    if (!byQuestion.has(q.id)) byQuestion.set(q.id, chapter);
}
export const lessonFor = (id) => byQuestion.get(id);
export function practiceOrder(topic) {
  return topic.questions.toSorted(
    (a, b) => lessonFor(a.id).index - lessonFor(b.id).index,
  );
}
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
