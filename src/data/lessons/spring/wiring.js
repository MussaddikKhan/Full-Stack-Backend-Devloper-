export default {
  id: "wiring",
  topic: "spring",
  group: "Spring Core",
  name: "Start with plain Java",
  title: "Why would I give Spring control of my objects?",
  lab: "CoreTest#manualWiring",
  drills: [
    {
      id: "wiring-1",
      section: "Start with plain Java",
      title: "Can dependency injection work in a plain Java program?",
      answer:
        "Yes. The test creates a Desk and passes in a Catalog through its constructor. That is the entire injection step.",
      followUp: "What does Spring add here?",
      reply:
        "Spring can discover or register the components, resolve dependencies and manage startup and shutdown.",
    },
    {
      id: "wiring-2",
      section: "Start with plain Java",
      title:
        "Why does a unit test need a real database just to check punctuation?",
      answer:
        "The formatting class may be constructing its data source internally. Make the lookup a constructor parameter and supply a small fake for this test.",
      followUp: "Which test still needs the database?",
      reply:
        "A separate integration test should check that the actual query maps the right title for each ID.",
      scenario: true,
    },
    {
      id: "wiring-3",
      section: "Start with plain Java",
      title: "Does every dependency need its own interface?",
      answer:
        "No. Inject a concrete type when it already describes the dependency clearly. A small interface is useful when the caller should be independent of a storage or network choice.",
      followUp: "How many methods should Catalog expose?",
      reply:
        "Start with what the client actually needs. This client only needs title lookup.",
    },
    {
      id: "wiring-4",
      section: "Start with plain Java",
      title: "Why keep the dependency final?",
      answer:
        "The constructor must provide a value and the field cannot be reassigned later. This makes a stable dependency easy to see.",
      followUp: "Does final guarantee a safe shared catalog?",
      reply:
        "No. The referenced catalog may still contain mutable state that needs protection.",
    },
  ],
  related: ["inject"],
  check: [
    "When is the lambda in the test actually asked for a title?",
    1,
    [
      "When the record is declared",
      "Declaring a type creates no Desk instance.",
    ],
    [
      "When label() calls catalog.title(id)",
      "That call executes the supplied implementation.",
    ],
    ["Only after Spring starts", "The test uses plain Java."],
  ],
  body: `Imagine your first task at a library. Print the label **7 — Dune**. Yesterday the title came from a spreadsheet. Tomorrow it will come from a database. Which line should change when the storage changes?

## Find the decision hiding inside new

~~~java
class Desk {
    private final FileCatalog catalog = new FileCatalog();
    String label(long id) {
        return id + " — " + catalog.title(id);
    }
}
~~~

The desk has two jobs. It formats a label and chooses how to find the title. To test a dash and a number you might need a real file. Circle \`new FileCatalog()\`. The issue is the decision made there. Creating an ordinary result object with \`new\` is perfectly fine.

## Describe what the desk needs

~~~java
interface Catalog {
    String title(long id);
}

record Desk(Catalog catalog) {
    String label(long id) {
        return id + " — " + catalog.title(id);
    }
}
~~~

The interface describes one operation. The record provides a constructor taking a Catalog and stores that reference in a final field. The desk still calls \`title()\`. It no longer chooses the implementation. We can test it with a tiny stand-in.

~~~unpack
Desk desk = new Desk(id -> "Dune");
Desk|Type|The class responsible for formatting a label.
new Desk|Constructor call|We supply the collaborator at creation time. This is constructor injection.
id -> "Dune"|Lambda|The Catalog interface has one abstract method. This implementation returns a fixed title for the test.
~~~

The lambda runs only when the desk asks for a title. Change the lambda to \`id -> "Foundation"\`. The formatting code stays untouched. A better fake for a missing-book test would reject unknown IDs.

## Move assembly to one place

~~~sequence
Assembly|Create catalog|In a tiny program main can build the catalog. A larger application might need settings, a database pool and a clock first.
Injection|Create desk|Pass the ready catalog into the constructor. A required dependency is visible in the signature.
Business call|label(7)|The desk asks for a title and formats it. The caller gets a String without knowing where the title came from.
~~~

Inversion of control means handing responsibility for a decision to something outside the object. Dependency injection is one way to do that. Spring Core supplies a container that can assemble a graph of objects and manage their lifetimes. Boot helps start and configure that container. Neither part needs to know how your label should look.

> Pehle socho Desk ko kaam karne ke liye kya chahiye. Phir alag se socho woh cheez banayega kaun. Ye dono decisions alag hote hi DI samajh aane lagti hai.

## Explain the cost in an interview

A single calculation needs no framework. In a service with many dependencies we gain one place to wire components, validate required collaborators and close shared resources. The cost is that some mistakes first appear when the container starts. Keep a plain Java test for the calculation and a small context test for the wiring. The next chapter builds that context.`,
};
