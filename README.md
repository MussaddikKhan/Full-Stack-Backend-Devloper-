# Full-Stack-Backend-Devloper-
Aura++

## Prepare · Java Interviews

Prepare is a React learning site for Java backend interviews. It contains 153 lessons across six subjects. The Core Java roadmap has 100 articles, 557 distinct solved questions with follow-ups (including 189 scenarios), 100 runnable Java files and one explained multiple-choice question per lesson. Across all subjects there are 872 technical questions and eight project prompts.

### Read Core Java

Each chapter starts with a concrete example. Select a dotted term for an explanation in the reader. Blue Java names include classes and interfaces, and teal calls have method notes. Code walkthroughs match expressions to their role. Use the arrows on a diagram to step through a decision.

1. Select **Learn → Core Java**. Expand **Collections → List → ArrayList** or type a class name into **Find a topic**. On mobile, open **Core Java · Topics**. Use **Code** to jump to the complete file and **Answers** to jump to solved questions. The MCQ follows the solutions.
2. Step through the ArrayList slots, download `PageResults.java`, and run `java PageResults.java` from the download folder with JDK 17 or later. Insert `ids.set(0, 10);` before the first add to reproduce a bounds failure. Compare the size with the index.
3. In **Exceptions & debugging → Stack traces & breakpoints**, follow the import failure, switch on `strip()` and change the input. The browser walkthrough uses four preset inputs. Run the downloadable source locally to test your own edits.
4. In **Concurrency**, reproduce a lost update, compare it with an atomic increment and inspect a blocked worker. The virtual thread variation in **Modern Java** needs JDK 21. The original downloadable example uses a Java 17 executor.
5. **All 100 Java programs** downloads a ZIP with the lesson order, run commands and expected results. The website runs without Java installed. For the downloaded programs, 97 run with a full JDK 17 or later alone. The two database examples also need [h2-2.3.232.jar](https://repo.maven.apache.org/maven2/com/h2database/h2/2.3.232/h2-2.3.232.jar) in the same folder. The ScopedValue program requires JDK 25 or later. Each example shows its own command.
6. Follow **JDBC → JDBC batches & savepoints** to recover from duplicate orders. In **Networking → Payment retries & timeouts**, change the key or amount and see how a lost reply can lead to a duplicate charge. The local socket and HTTP labs use loopback only.

### Learn Spring from the beginning

Choose **Learn → Spring Boot → Spring Core → Start with plain Java**. Follow **Next lesson** through these five stages. The links at the top of each chapter also let you move directly between stages. JPA and Hibernate share the JPA & Hibernate subject. Security has a separate branch within Spring Boot.

| Stage | Lessons | Solved questions | Starting problem |
| --- | ---: | ---: | --- |
| Spring Core | 7 | 30 | Who creates the catalog for a library desk? |
| Spring Boot and MVC | 12 | 64 | What happens between startup, an HTTP request and the response? |
| JPA | 10 | 49 | Which object represents a row and when does an edit reach the database? |
| Hibernate | 5 | 25 | Why does listing three shelves take four SQL statements? |
| Spring Security | 7 | 30 | Who is signed in and which record may that person read? |

The 41 articles work as a reading path on their own. Trace the same book from a label to a checkout, a database row and a protected account. Try **Last-copy checkout** for a two-reader timeline, **Entity states & merge** for a comparison of Java references, and **Sessions, cookies & CSRF** for a request that fails even though the member is signed in.

Each article leads into solved questions, follow-ups and an explained self-check. The optional code and setup section starts collapsed. **Run lab** opens the matching example from the [lab project](labs/library-api/README.md), its Maven command and the full source. Several lessons share a test to examine different parts of the same behavior. Run all 35 tests with a full JDK 17 or 21 and Maven 3.9.

```sh
cd labs/library-api
mvn test
```

The example targets Spring Boot 3.5.11 and Jakarta Persistence. The local loan server uses temporary H2 data. Security examples use separate test contexts with simulated requests and synthetic claims. They do not add login to the running loan server.

### Other study options

1. On **Lists, sets & queues**, change the input in [LibraryLab.java](public/LibraryLab.java). With a JDK 17 or later, run `java public/LibraryLab.java` in the repository root. Explain which collection keeps duplicate visits.
2. After **Threads from zero**, use the interactive race timeline. Explain why two students can both receive approval even though the counter ends at zero. Try the monitor and atomic versions of the lab.
3. In **Spring Boot → Last-copy checkout**, download the local project. The [lab guide](labs/library-api/README.md) covers setup. Run the tests, inspect the SQL and add a read endpoint. The example uses H2, dummy identities and ephemeral data.
4. Use **Résumé & projects** to distinguish work you can demonstrate from an idea for a future extension. Rehearse an example with a failure, a change and a measured result.

### Start locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. A browser stores progress, bookmarks and notes locally for that site origin. The application has no login or hosted database. Spring AI is a study subject and requires no model key.

### Practise

Open a question to read the answer and follow-up in place. **Next question** stays within the filtered results. Use **Read lesson** for the full article and Back to return. This works in subject lists, scenarios, company sets, exams, saved items and search. Existing bookmarks and notes still use the same question IDs. Use the subject, study area and chapter filters to narrow a large list.

- Choose **Scenarios → Design rounds**. Try the wallet transfer, library checkout or policy assistant. Start with one clarifying question and draw the request flow before comparing it to the walkthrough. The Spring examples cover delivery policies, returning a copy, report jobs, private downloads and paginated summaries.
- Use **Practice** to pick a subject and **Search** to filter questions by subject and type. Press `/` to search. Use **Saved** to review bookmarks.
- In SQL, download [practice.sql](public/practice.sql) and run it once in a fresh PostgreSQL database. The header explains the parameters used in the examples. Several exercises change the sample data.
- [Templates.java](src/data/Templates.java) contains eight compact Java templates. DSA exercises are excluded from the main study plan.
- Company and Infosys tracks are independent practice sets. Check the current official syllabus or recruiter instructions for your specific assessment.

### Verify and build

```sh
npm test
npm run test:java
npm run build
npm run offline
npm run preview
```

The Node tests check question identity, progress migration, study order, lab commands, question destinations and the archives. With a full JDK 17 or newer, `npm run test:java` compiles available programs for their stated release, runs each in a fresh JVM, checks the output and writes `offline/Core-Java.zip`. Missing prerequisites are reported as skips. To require all examples, use JDK 25 and run `npm run test:java -- --all`. Put the H2 driver in the project root or the local Maven cache, or set `H2_JAR` to its file path. The heap pollution lesson intentionally produces an unchecked warning. A runtime containing the Java compiler module but missing javac and ct.sym can run `npm run test:java -- --compact-jdk` to check source and target level 17 against its own libraries. PGlite runs the SQL examples against the downloadable practice dataset. To check the Java templates with a JDK, run the following in the repository root.

```sh
mkdir -p /tmp/prepare-tests
javac --release 17 -d /tmp/prepare-tests src/data/Templates.java tests/TemplatesTest.java
java -ea -cp /tmp/prepare-tests TemplatesTest
```

The offline command packages the lessons, fonts, templates and downloadable labs into `offline/Prepare.html`. Open this file with a modern browser. Progress storage for local files depends on browser settings. Running the Spring lab separately requires Maven and a JDK, with internet access to fetch dependencies on first use.

For an optional desktop and mobile navigation check, install Python Playwright and its Chromium browser, then run `python tests/navigation.py` after `npm run offline`. Set `CHROMIUM_PATH` to use an existing Chromium binary. The check supplies the generated HTML in memory, blocks network access and verifies the embedded lab download.

Serve the contents of `dist/` over HTTP. Relative asset paths and hash routing support static hosting under a subdirectory.

### Project structure

- `src/app` defines the routes and shared layout.
- `src/components` holds shared interface elements.
- `src/features` separates the lesson reader, question library, study session and template viewer.
- `src/hooks` handles progress, notes and migration from the earlier site.
- `src/data/lessons` contains one file per article, its practice prompts and the ordered lesson registry. `java/roadmap.js` defines Java branches, and `build/coreJava.js` extracts the runnable program and expected output from each article. `src/data/checks.js` provides the self-checks.
- `src/data/glossary` holds the reader definitions. In an article, an `unpack` fence contains a line of code and ordered rows of `token|role|explanation`. A `sequence` fence holds three steps of `label|value|explanation`. The visual examples live in `src/features/learn/figures`.
- `src/data/topics`, `practice` and `cases` separate subject material, additional exercises and full design rounds. Keep question IDs stable because tracks, bookmarks and notes use them.
- `src/styles` contains base, reader, library and study styles.
- `tests` contains the JavaScript, PostgreSQL and Java checks.

### Reading

Background material for the original exercises includes selected topics from [books-2](https://github.com/dfparker2002/books-2), [Java interview Q&A in English](https://github.com/ViacheslavChernyshov/java-interview-questions-and-answers/tree/master/eng), [Java full-stack interview kit](https://github.com/Venkatesh-Bharath/java-fullstack-interview-kit) and [Spring AI 1.0](https://github.com/spring-projects/spring-ai/tree/v1.0.0/spring-ai-docs/src/main/antora/modules/ROOT/pages/api). Additional topic references for Core Java were *Top 1000 Java Interview Question & Answers* and *Java Programming Interviews Exposed*. Additional references for the Spring path include selected sections of *Spring 5 Recipes* (4th edition), *Pro Spring Boot* and *Hibernate Tips*. The OCA Java SE 8 study guide provided background on Java fundamentals. The examples use current project dependencies and Jakarta names where older material uses javax. The lessons, questions and walkthroughs are included in the site. The reference PDFs are excluded from the project and downloads. These external sources are optional.
