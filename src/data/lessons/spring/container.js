export default {
  topic: "spring",
  id: "container",
  name: "Beans & dependency injection",
  title: "Who creates a Spring object?",
  related: [
    "boot",
    "inject",
    "beans",
    "missing",
    "cycle",
    "scope",
    "config",
    "aop",
    "configorder",
    "bean-lifecycle",
  ],
  drills: [
    {
      id: "container-1",
      section: "Beans & dependency injection",
      title: "Is inversion of control limited to constructor injection?",
      answer:
        "No. It describes handing control of creation or execution to a framework. Injection is one application. A framework calling my request handler is another.",
      followUp: "What stays in application code?",
      reply:
        "The library’s business rules. The container should not decide who may borrow a book.",
    },
    {
      id: "container-2",
      section: "Beans & dependency injection",
      scenario: true,
      title:
        "Why does a prototype bean injected into a singleton seem to be reused?",
      answer:
        "Dependencies of the singleton are normally resolved when it is constructed. A prototype supplied at that moment remains referenced by that singleton.",
      followUp: "How can you request a fresh instance each time?",
      reply:
        "Inject an ObjectProvider for the prototype and call getObject at the point of use, or redesign the state as method-local data.",
    },
    {
      id: "container-3",
      section: "Beans & dependency injection",
      title: "What is a starter compared with auto-configuration?",
      answer:
        "A starter brings a compatible set of libraries into the build. Auto-configuration registers beans when its conditions match at runtime.",
      followUp: "Why might adding a starter change behavior?",
      reply:
        "New classes on the classpath can satisfy previously unmatched conditions. Inspect the conditions report and custom overrides.",
    },
  ],
  body: `Start without Spring. A librarian needs a catalog to look up books. Someone must create the catalog, give it to the librarian, and decide how long to keep both objects. Spring takes responsibility for this wiring.

## Who creates the catalog?

A caller asks for a shelf label for book 7. We want the text “7 — Dune”. The library knows the label format. A catalog knows the title. If the library built a database connection inside every lookup, even checking the dash in a label would need a database.

~~~sequence
Startup|Catalog|Create one object that can answer a title lookup. In a test we can make it always say Dune.
Construction|Library|Give that catalog to the Library constructor. The class keeps the reference so it can use the catalog later.
Request|7 — Dune|library.label(7) asks the supplied catalog for the title, then formats the label. Construction finished before the request arrived.
~~~

Spring’s container is the part of Spring that creates and connects objects it manages. Such an object is called a **bean**. Giving an object the collaborator it needs is **dependency injection**. We can understand both ideas by doing that wiring ourselves first.

## Build the dependency by hand

~~~java
interface Catalog {
    String title(long id);
}

class Library {
    private final Catalog catalog;
    Library(Catalog catalog) { this.catalog = catalog; }

    String label(long id) {
        return id + " — " + catalog.title(id);
    }
}
~~~

In a small Java test, \`Library library = new Library(id -> "Dune")\` creates a fake catalog using a lambda. Calling \`library.label(7)\` returns “7 — Dune”. No server, database or framework is needed. The catalog is a **dependency** because the library cannot do its job without it. Supplying that dependency through the constructor is dependency injection.

What happens if Library creates a database connection itself? Now every test must satisfy database configuration even when it only wants to check label formatting. Moving creation outside keeps that decision in one place.

## Hand the wiring to Spring

~~~java
@Configuration
class LibraryConfig {
    @Bean
    Catalog catalog() {
        return id -> "Dune";
    }

    @Bean
    Library library(Catalog catalog) {
        return new Library(catalog);
    }
}
~~~

A **bean** is an object managed by Spring’s container, the ApplicationContext. The two methods tell Spring how to create each object. Spring sees a Catalog parameter and supplies the matching bean. Our fake is intentionally tiny. A real implementation could look up an ID through a repository.

An alternative is marking an application class with \`@Service\` so scanning discovers it and Spring uses its constructor. Choose one registration strategy for a particular bean. Registering the same implementation twice can introduce ambiguous choices.

## What happens at startup?

~~~flow
Launcher|main|SpringApplication.run starts the application and prepares settings such as profiles.
Discovery|Definitions|Spring discovers configuration, scanned components and conditional Boot defaults. A definition is a recipe for creating a bean.
Wiring|Instances|For an ordinary eager singleton, Spring resolves the constructor arguments, creates the object and applies initialization callbacks.
Ready|Requests|The initialized application can now handle requests. A singleton service can be called by many request threads.
~~~

Boot bundles common dependencies as starters. Auto-configuration checks conditions such as which classes are present and whether you already supplied a bean. When startup fails, read the first useful cause and identify the required type. No candidate usually means scanning, profile or registration. Two candidates mean the choice must be explicit.

## When the second student gets the first student’s book

An ordinary Spring singleton gives you one instance for a bean definition in that application context. Two requests can enter the same instance at the same time. Suppose we add a field called \`currentBookId\` to Library so that a helper can read it later.

| Time | Request A | Request B | Field in Library |
| --- | --- | --- | --- |
| 1 | Stores 7 | | 7 |
| 2 | Pauses | Stores 12 | 12 |
| 3 | Reads the field to print a label | | 12 |

A gets a label for 12. The catalog was correct. The service asked it the wrong question. Pass the ID as an argument as we did in \`label(long id)\`. Each call keeps its own ID. You still need to ensure that any state inside the shared catalog is safe for concurrent use.

You can test the label without starting Spring. Place these lines in a method in the same package as the example.

~~~java
Library library = new Library(id -> {
    if (id == 7) return "Dune";
    throw new IllegalArgumentException("Unknown book");
});
System.out.println(library.label(7));
~~~

The successful lookup prints “7 — Dune”. Calling \`library.label(12)\` now reports “Unknown book”. These two calls check your Java behaviour. A separate Spring test should start the context to check that it can actually find and inject the real Catalog bean.`,
};
