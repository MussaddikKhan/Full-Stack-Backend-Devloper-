# Full-Stack-Backend-Devloper-
Aura++

## Prepare · Java Interviews

Prepare is a React study site for Java backend interviews. It includes 210 questions across six technical subjects and eight résumé prompts. The scenario view groups 132 of the technical questions, including 12 longer design walkthroughs. Every question has an independently revealed follow-up.

### Start locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. A browser stores progress, bookmarks and notes locally for that site origin. The application has no login or hosted database. Spring AI is a study subject and requires no model key.

### Practise

- Choose **Scenarios → Design rounds**. Try the wallet transfer, library checkout or policy assistant. Start with one clarifying question and draw the request flow before revealing the walkthrough.
- Use **Topics** to filter by section and question type. Press `/` to search. Use **Saved** to review bookmarks.
- In SQL, download [practice.sql](public/practice.sql) and run it once in a fresh PostgreSQL database. The header explains the parameters used in the examples. Several exercises change the sample data.
- [Templates.java](src/data/Templates.java) contains eight compact Java templates. DSA exercises are excluded from the main study plan.
- Company and Infosys tracks are independent practice sets. Check the current official syllabus or recruiter instructions for your specific assessment.

### Verify and build

```sh
npm test
npm run build
npm run preview
```

The Node tests check the question bank, saved-progress migration and search. PGlite runs the SQL examples against the downloadable practice dataset. To check the Java templates with a JDK, run the following in the repository root.

```sh
mkdir -p /tmp/prepare-tests
javac --release 17 -d /tmp/prepare-tests src/data/Templates.java tests/TemplatesTest.java
java -ea -cp /tmp/prepare-tests TemplatesTest
```

Serve the contents of `dist/` over HTTP. Relative asset paths and hash routing support static hosting under a subdirectory.

### Project structure

- `src/app` defines the routes and shared layout.
- `src/components` holds shared interface elements.
- `src/features` separates the question library, study session and template viewer.
- `src/hooks` handles progress, notes and migration from the earlier site.
- `src/data/topics`, `practice` and `cases` separate subject material, additional exercises and full design rounds. Keep question IDs stable because tracks, bookmarks and notes use them.
- `src/styles` contains base, library and study styles.
- `tests` contains the JavaScript, PostgreSQL and Java checks.

### Reading

The site links to selected material from [books-2](https://github.com/dfparker2002/books-2), [Java interview Q&A in English](https://github.com/ViacheslavChernyshov/java-interview-questions-and-answers/tree/master/eng), [Java full-stack interview kit](https://github.com/Venkatesh-Bharath/java-fullstack-interview-kit) and [Spring AI 1.0](https://github.com/spring-projects/spring-ai/tree/v1.0.0/spring-ai-docs/src/main/antora/modules/ROOT/pages/api). See the in-app Reading list for subject links and version notes.
