const english =
  "https://github.com/ViacheslavChernyshov/java-interview-questions-and-answers/tree/master/eng";
const kit = "https://github.com/Venkatesh-Bharath/java-fullstack-interview-kit";
const books = "https://github.com/dfparker2002/books-2";
const springAI =
  "https://github.com/spring-projects/spring-ai/blob/v1.0.0/spring-ai-docs/src/main/antora/modules/ROOT/pages/api";
export const sources = [
  [
    "Java interview questions and answers",
    english,
    "Use the English section navigators for deeper JVM, persistence, transactions and design questions.",
  ],
  [
    "Java full-stack interview kit",
    kit,
    "The Amazon booking exercise and the Infosys notes informed the practice routes. These community notes span multiple experience levels.",
  ],
  [
    "Java book collection",
    books,
    "Selected material on objects, persistence, REST and microservices. Older books use older APIs. Check the relevant framework version before using examples.",
  ],
  [
    "Spring AI 1.0 reference",
    springAI.replace("/blob/", "/tree/"),
    "Versioned reference for the Spring AI examples. Verify method names against your project version.",
  ],
];
const section = (name) => [
  name.replace(/^\d+\. /, ""),
  english + "/" + encodeURIComponent(name),
];
const chapter = (title, path) => [
  title,
  kit + "/blob/f0301fe913eaad5c81ca00bbbedad9e679c81e8f/" + path + ".md",
];
export const reading = {
  java: {
    book: "Effective Java, 2nd ed. · Items 1–2 and 8–9 on object construction, equality and hashing.",
    links: [
      chapter("Java fundamentals", "Java"),
      ...[
        "10. HashMap equals hashCode",
        "3. Memory and Garbage Collection",
        "4. Collections",
        "7. Exceptions",
        "8. Stream API",
        "9. Multithreading",
        "12. String",
        "13. Immutability",
        "19. CompletableFuture and Asynchrony",
        "20. Records and Generics",
      ].map(section),
    ],
  },
  spring: {
    book: "Learn Microservices with Spring Boot · Chapters 3–6 on service layers, routing and testing. RESTful Best Practices · Versioning and caching.",
    links: [
      chapter("Spring Boot questions", "SpringBoot"),
      ...[
        "5. Spring Spring Boot",
        "6. REST HTTP",
        "14. Docker Kubernetes",
        "15. Kafka",
        "21. Redis",
      ].map(section),
    ],
  },
  jpa: {
    book: "Hibernate Tips · Mapping associations, Criteria queries and caching. High-Performance Java Persistence sample · JDBC batching and measurement.",
    links: [
      section("16. Hibernate JPA"),
      section("11. Transactions"),
      [
        "Spring Data JPA reference",
        "https://docs.spring.io/spring-data/jpa/reference/",
      ],
    ],
  },
  ai: {
    book: "Spring AI 1.0 · Start with ChatClient, then compare simple retrieval to modular RAG.",
    links: [
      "chatclient",
      "advisors",
      "chat-memory",
      "retrieval-augmented-generation",
      "tools",
      "structured-output-converter",
    ].map((file) => [
      file.replaceAll("-", " "),
      springAI + "/" + file + ".adoc",
    ]),
  },
  lld: {
    book: "Effective Java, 2nd ed. · Factories and builders. Learn Microservices with Spring Boot · Moving from a single app to services.",
    links: [
      chapter("Booking discussion", "Amazon/Amazon"),
      ...["2. Design Patterns", "18. OOP and SOLID", "17. Microservices"].map(
        section,
      ),
    ],
  },
  sql: {
    book: "SQL examples target PostgreSQL. Names beginning with a colon are query parameters supplied by the application.",
    links: [
      chapter("SQL questions", "SQL"),
      section("1. Databases SQL PostgreSQL"),
      section("11. Transactions"),
      ["PostgreSQL documentation", "https://www.postgresql.org/docs/current/"],
    ],
  },
  resume: {
    book: "Use these as rehearsal prompts. Describe a proposed design as a plan unless you implemented it.",
    links: [
      chapter("Infosys discussion", "Infosis/InfosisInterview"),
      chapter("Early-career practice", "HCL/HCL_0%20to%202%20Years%20Walkin"),
    ],
  },
};
