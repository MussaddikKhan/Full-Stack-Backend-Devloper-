import { chaptersFor } from "./lessons/index.js";
import jpaPractice from "./practice/jpa.js";
import lldPractice from "./practice/lld.js";
import sqlPractice from "./practice/sql.js";
import aiPractice from "./practice/ai.js";
import springPractice from "./practice/spring.js";
import javaPractice from "./practice/java.js";
import java from "./topics/java.js";
import spring from "./topics/spring.js";
import jpa from "./topics/jpa.js";
import ai from "./topics/ai.js";
import lld from "./topics/lld.js";
import sql from "./topics/sql.js";
import resume from "./topics/resume.js";
import javaCases from "./cases/java.js";
import springCases from "./cases/spring.js";
import jpaCases from "./cases/jpa.js";
import aiCases from "./cases/ai.js";
import lldCases from "./cases/lld.js";
import sqlCases from "./cases/sql.js";

function subject(id, name, description, items, cases = []) {
  const prompts = [
    ...items,
    ...chaptersFor(id).flatMap((lesson) => lesson.drills),
    ...cases.map((item) => ({
      ...item,
      scenario: true,
      section: "Service design",
    })),
  ];
  return {
    id,
    name,
    description,
    questions: prompts.map((item) => ({ ...item, topic: id, subject: name })),
  };
}

export const topics = [
  subject(
    "java",
    "Core Java",
    "OOP, collections, streams, concurrency and the JVM.",
    [...java, ...javaPractice],
    javaCases,
  ),
  subject(
    "spring",
    "Spring Boot",
    "Spring Core, Boot configuration, MVC, testing and Spring Security.",
    [...spring, ...springPractice],
    springCases,
  ),
  subject(
    "jpa",
    "JPA & Hibernate",
    "Entity states, Spring Data queries, transactions and Hibernate performance.",
    [...jpa, ...jpaPractice],
    jpaCases,
  ),
  subject(
    "ai",
    "Spring AI",
    "ChatClient, RAG, vector search, tools and evaluation.",
    [...ai, ...aiPractice],
    aiCases,
  ),
  subject(
    "lld",
    "Low Level Design",
    "SOLID, design patterns and service walkthroughs.",
    [...lld, ...lldPractice],
    lldCases,
  ),
  subject(
    "sql",
    "SQL",
    "Joins, window functions, indexing and PostgreSQL.",
    [...sql, ...sqlPractice],
    sqlCases,
  ),
];
export const projects = subject(
  "resume",
  "Résumé & projects",
  "Your internship, e-wallet and digital library.",
  resume,
);
export const core = topics.flatMap((t) => t.questions);
export const questions = [...core, ...projects.questions];
export const byId = new Map(questions.map((q) => [q.id, q]));
export const rounds = core.filter((q) => q.brief);
export const scenarios = [
  ...rounds,
  ...core.filter((q) => q.scenario && !q.brief),
];
export function matches(q, term) {
  if (!term.trim()) return true;
  const text = Object.values(q).join(" ").toLowerCase();
  return term
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => text.includes(word));
}
