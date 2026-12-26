export default {
  id: "lazy-boundary",
  topic: "jpa",
  group: "Hibernate internals",
  name: "Proxies & lazy initialization",
  title: "Why does a perfectly good shelf fail during JSON conversion?",
  lab: "PersistenceTest#lazyBoundary",
  drills: [
    {
      id: "lazy-boundary-1",
      section: "Proxies & lazy initialization",
      title: "What is the default fetch behavior of common JPA relationships?",
      answer:
        "To-many associations default to lazy. ManyToOne and OneToOne default to eager. Declare the plan deliberately and inspect what the provider actually loads.",
      followUp: "Does eager imply one join?",
      reply:
        "No. A provider can use additional select statements to satisfy eager fetching.",
    },
    {
      id: "lazy-boundary-2",
      section: "Proxies & lazy initialization",
      title:
        "Why does the endpoint pass in a transactional test and fail in production?",
      answer:
        "A surrounding test transaction can leave the entity managed while the test reads it. Production may serialize after that boundary has ended.",
      followUp: "How can the test catch this?",
      reply:
        "Clear or close the context and read the returned representation. It should contain all required data without further SQL.",
      scenario: true,
    },
    {
      id: "lazy-boundary-3",
      section: "Proxies & lazy initialization",
      title: "How can I check loaded state without a Hibernate-specific API?",
      answer:
        "A JPA PersistenceUnitUtil can check whether a named attribute is loaded for a particular entity.",
      followUp: "Does knowing it is unloaded fix the problem?",
      reply:
        "No. Define what the caller needs and fetch or project those values during the operation.",
    },
  ],
  related: ["lazy", "fetch"],
  check: [
    "Which change most directly reproduces the lab failure?",
    0,
    [
      "Clear the context before first reading the lazy collection",
      "The collection can no longer initialize here.",
    ],
    ["Read the initialized shelf name", "That field already has its value."],
    [
      "Construct a DTO of strings before detachment",
      "Only the copied values are accessed later.",
    ],
  ],
  body: `A debugger shows a Shelf object with an ID and a name. The controller returns it. When the JSON writer asks how many books it contains, the request ends in \`LazyInitializationException\`. The shelf exists. The missing piece is the ability to load its remaining data.

## Separate the parent from its collection

An association can be represented by a proxy or by a persistent collection managed by Hibernate. It can carry enough information to find related rows later. Loading the parent does not mean every association has already been read.

~~~sequence
Find|Shelf A|The parent row is available. Its books collection is still uninitialized in this mapping.
Detach|em.clear()|The Java reference survives, but that collection no longer has an active loading context.
Read|books.size()|This operation needs the collection contents in the lab. Hibernate cannot run the missing query and raises an exception.
~~~

## Ask before touching the data

~~~unpack
Hibernate.isInitialized(parent.books)
Hibernate|Provider utility class|This class belongs to Hibernate. Other JPA providers may expose different diagnostics.
isInitialized|Static method|Check whether the collection or proxy has already been initialized.
parent.books|Persistent collection|An object can be present while its elements have not been loaded.
~~~

The test calls this method before clearing the context. Try reading the size while still managed and then detaching. The contents are already available for this simple case, so the assertion expecting an exception should fail. A debugger that evaluates getters can accidentally do that same work.

## Choose the result while the context is open

For a summary page, select the name and count as values. For a detail view, load the exact association needed and build a response DTO inside the service transaction. A DTO is a separate data shape, so a serializer traversing it cannot suddenly ask an entity for a new relationship unless you put an entity inside it.

~~~java
record ShelfSummary(String name, int bookCount) {}
// While the necessary data is available
return new ShelfSummary(parent.name, parent.books.size());
~~~

For a list of many shelves this code alone may issue one query per collection. The next lesson measures that problem.

> Object ka reference milna aur uske andar ka saara data load hona alag baatein hain. Debugger mein getter kholne se bhi query chal sakti hai.

## Why opening the session longer can hide the cost

Open Session in View can leave persistence access available during response rendering. A request may succeed while issuing many unexpected queries after the service returns. This lab disables the setting. For a predictable API, decide the fetch plan where the use case is known. Making every association eager can produce extra joins or separate selects on unrelated pages.`,
};
