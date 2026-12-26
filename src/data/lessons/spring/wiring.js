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
        "Yes. The caller creates a Desk and passes in a Catalog through its constructor. That is the entire injection step.",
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
    "When does the lambda supplied to Desk actually look up a title?",
    1,
    [
      "When the record is declared",
      "Declaring a type creates no Desk instance.",
    ],
    [
      "When label() calls catalog.title(id)",
      "That call executes the supplied implementation.",
    ],
    [
      "Only after Spring starts",
      "The desk can already print a label in plain Java.",
    ],
  ],
  body: `At 9 AM the librarian asks you to print **7 — Dune**. At noon she wants the title in Hindi. At 4 PM her spreadsheet is replaced by a database. All three requests affect the same line on the screen. Should all three force you to change the class that prints it?

## Work backwards from one label

Cover the title with your thumb. You can still write the number and the dash. Cover the number instead. You can see the title, but how did the program know which title belonged there?

There are two separate questions hiding in that one short label.

| Question | Input | Answer | Who knows it? |
| --- | --- | --- | --- |
| What is book 7 called? | 7 | Dune | The catalog |
| How should we print it? | 7 and Dune | 7 — Dune | The desk |

A **dependency** is something one piece of code needs to do its job. A desk needs a way to look up titles. The catalog can look up a title without knowing whether it will be printed, emailed or spoken aloud. That direction matters.

If someone asks for a colon between number and title, edit the desk. For the Hindi label, supply a catalog that knows the Hindi edition. If each visitor can choose a language, pass that choice into the lookup too. Now a book ID alone is insufficient. If the file becomes a database, change the lookup. Separating those reasons to change is the point of the next two versions of the code.

## Who chose the file?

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

The interface describes one operation. Give it a book ID and it must return a title. Where does the title come from? The interface leaves that choice open.

If \`record Desk(Catalog catalog)\` looks unfamiliar, here is the part Java effectively supplies for this example. This is an alternative way to write the desk using an ordinary class. You only need one of the two versions.

~~~java
class Desk {
    private final Catalog catalog;

    Desk(Catalog catalog) {
        this.catalog = catalog;
    }

    Catalog catalog() { return catalog; }

    String label(long id) {
        return id + " — " + catalog.title(id);
    }
}
~~~

Read \`this.catalog = catalog\` from right to left. On the right is the object the caller supplied. On the left is the field where this desk remembers it. The desk still calls \`catalog.title(id)\`. It no longer chooses which implementation answers. A record gives us that constructor and accessor along with other generated methods such as \`equals()\`.

The smallest possible catalog can answer every lookup with Dune. That makes it easy to see where the catalog is supplied.

~~~unpack
Desk desk = new Desk(id -> "Dune");
Desk|Type|The class responsible for formatting a label.
new Desk|Constructor call|We supply the collaborator at creation time. This is constructor injection.
id -> "Dune"|Lambda|The Catalog interface has one abstract method. This first version returns the same title for every ID.
~~~

The lambda runs only when the desk asks for a title. Change the lambda to \`id -> "Foundation"\`. The formatting code stays untouched. But a reader who asks for book 8 would get exactly the same answer. Let’s fix that.

## Slow down at the arrow

There are two different moments here. When \`new Desk(...)\` runs, Java gives the desk a **way to answer** a future question. When \`desk.label(7)\` runs, the desk finally asks that question. Imagine handing a receptionist a phone number in the morning and calling it only when a visitor arrives.

~~~java
Catalog catalog = id -> id == 7 ? "Dune" : "Unknown";
Desk desk = new Desk(catalog);
~~~

Read \`?\` as “then” and the colon as “otherwise”. Calling \`desk.label(7)\` produces **7 — Dune**. Calling \`desk.label(8)\` produces **8 — Unknown**. Same desk, same catalog, different input. Now replace the entire first line with a catalog that can read a database. The second line still describes exactly what a desk needs.

One design question remains. Would you really print “Unknown” on a customer's order? For a missing book you might return an empty \`Optional<String>\` and let the caller choose a response. That changes the agreement between the two classes. Switching storage while keeping that agreement is the easy case.

## Move assembly to one place

~~~sequence
Assembly|Create catalog|In a tiny program main can build the catalog. A larger application might need settings, a database pool and a clock first.
Injection|Create desk|Pass the ready catalog into the constructor. A required dependency is visible in the signature.
Business call|label(7)|The desk asks for a title and formats it. The caller gets a String without knowing where the title came from.
~~~

Inversion of control means handing responsibility for a decision to something outside the object. Dependency injection is one way to do that. Spring Core supplies a container that can assemble a graph of objects and manage their lifetimes. Boot helps start and configure that container. Neither part needs to know how your label should look.

> Pehle socho Desk ko kaam karne ke liye kya chahiye. Phir alag se socho woh cheez banayega kaun. Ye dono decisions alag hote hi DI samajh aane lagti hai.

## Explain the cost in an interview

A single calculation needs no framework. In a service with many dependencies we gain one place to wire components, validate required collaborators and close shared resources. The cost is that some mistakes first appear when the container starts. Keep a plain Java test for the calculation and a small context test for the wiring. The next chapter builds that context.

## What I would say if asked about injection

“I needed a title lookup to print a label. Originally the desk opened a file itself, so even a formatting change depended on a file being present. I moved that choice to the caller and made the lookup a required constructor argument. That's constructor injection. Spring can take over the caller's assembly work.”

Why a constructor? Picture a setter named \`setCatalog()\`. A caller could first create the desk, then accidentally call \`label(7)\` before supplying a catalog. A constructor makes it impossible to omit the argument. Java still permits an explicit null unless you reject it, for example with \`Objects.requireNonNull(catalog)\`. Use a setter when a meaningful default already exists and replacing it later makes sense.`,
};
