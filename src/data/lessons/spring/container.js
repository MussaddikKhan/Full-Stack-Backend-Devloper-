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

## Avoid a subtle shared-state bug

A singleton means one instance for that bean definition in a container. Imagine a service stores \`currentUserId\` in a field. Request A sets it, request B sets it, and A reads B’s ID. The container can create the correct object while your design still leaks data. Use method arguments and local variables for per-request state.

> Spring ne object bana diya. Thread safety ab bhi tumhari responsibility hai.

**Exercise.** Supply a catalog that throws for an unknown ID. Test Library with this fake, then replace it with one returning a title. Explain why neither test needs Spring. Next, write a separate context test to verify real wiring.`,
};
