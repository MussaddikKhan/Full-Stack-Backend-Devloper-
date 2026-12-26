export default {
  id: "scopes",
  topic: "spring",
  group: "Spring Core",
  name: "Singletons, prototypes & request scope",
  title: "Why does a fresh ticket keep coming back with the same identity?",
  lab: "CoreTest#prototypeInSingleton",
  drills: [
    {
      id: "scopes-1",
      section: "Singletons, prototypes & request scope",
      title: "Is a singleton bean automatically thread-safe?",
      answer:
        "No. Multiple request threads can call it simultaneously. A mutable field can be read or overwritten by another caller.",
      followUp: "What is a simple first fix?",
      reply:
        "Keep request data in local variables and review the safety of shared collaborators.",
    },
    {
      id: "scopes-2",
      section: "Singletons, prototypes & request scope",
      title: "Why did a request-scoped dependency fail on a scheduled worker?",
      answer:
        "The worker is running outside an HTTP request, so the scope has no current target to supply.",
      followUp: "Should I pass the entire request to the worker?",
      reply:
        "Pass only the durable ID or immutable values required by the job and check permissions at the appropriate boundary.",
      scenario: true,
    },
    {
      id: "scopes-3",
      section: "Singletons, prototypes & request scope",
      title: "Does ObjectProvider always create a new object?",
      answer:
        "It asks the container to resolve the dependency. A singleton definition usually returns the same object.",
      followUp: "How can I verify that experimentally?",
      reply:
        "Run the lab with and without prototype scope and compare the identity assertions.",
    },
  ],
  related: ["scope"],
  check: [
    "Printer is a singleton and Ticket is a prototype. How many tickets are created by reading the fixed field twice after construction?",
    0,
    [
      "Zero additional tickets",
      "Both reads use the one reference already stored.",
    ],
    ["One more", "Reading a field triggers no lookup."],
    ["Two more", "Only explicit fresh lookups request new prototypes."],
  ],
  body: `A printer should issue a fresh ticket for every request. You mark Ticket as prototype, inject it into a singleton Printer and still see one ticket reused. The annotation is working. Count how often Spring was actually asked for a Ticket.

## Count lookups, not calls

A Spring singleton is one shared instance for a bean definition in a container. Two definitions of the same class can give two instances. Two application replicas have separate containers. A prototype asks Spring to create another object **for each lookup**.

~~~sequence
Startup|Printer created|Spring resolves the Printer constructor once. Its Ticket parameter receives ticket A.
First call|Ticket A|The method reads an ordinary field. Java does not ask the container to resolve a dependency again.
Second call|Ticket A|The field still refers to ticket A. Prototype creation was requested only once.
~~~

## Inject a way to ask again

~~~unpack
Ticket next = tickets.getObject();
Ticket|Application class|The lab registers Ticket with prototype scope.
tickets|ObjectProvider|An injected provider that can ask the container for the target when needed.
getObject()|Method call|Resolve a ticket now. A new instance is created because this target is a prototype.
~~~

The test compares object identity using \`assertSame\` and \`assertNotSame\`. Change Ticket to singleton scope. Two provider lookups now return the same ticket. The provider controls **when** lookup happens. The scope controls **what** it returns.

## Choose a lifetime for the data

| Data | Reasonable lifetime | Failure if kept too long |
| --- | --- | --- |
| Stateless formatting service | Singleton | Mutable per-user fields can mix users |
| Current request details | Request scope or a method parameter | The next request might inherit another person's values |
| Multi-step browser session | Session scope when needed | Old state can survive between requests and consume memory |
| Temporary calculation | A local variable | A shared field introduces a race |

A web request scope supplies one target per request. A scoped proxy can be injected into a longer-lived service and find the current request's target when called. A background worker may have no active request. Pass the specific immutable data it needs when scheduling work.

> Prototype ka matlab har lookup par naya object. Agar lookup sirf constructor mein hua hai, toh har method call par naya ticket kaise milega?

## Debug two users seeing the same ticket

Separate the lifetime of the service from the lifetime of the value. A singleton printer with \`print(Ticket ticket)\` can be safe because each call has its own parameter. If a ticket is a simple value, create it directly. A provider is useful when creation itself depends on container-managed collaborators.`,
};
