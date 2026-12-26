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
    "When would reading the books on this shelf cause LazyInitializationException?",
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

## Empty and unloaded look deceptively similar

Imagine the desk has received a shelf card with **A, upstairs, shelf 12** printed on it. The card tells you which shelf to visit. It says nothing about how many books are there.

| What you have | What you can safely conclude |
| --- | --- |
| No matching shelf | There is no parent to display |
| Shelf A with an initialized empty collection | The loaded result contains zero books |
| Shelf A with an uninitialized collection | The number of books is still unknown |

Returning an empty list whenever loading fails turns “we could not look” into “we looked and found none”. A customer might even order another copy based on that answer. Keep the difference visible.

A normal ArrayList already contains its current elements. A Hibernate-managed collection may also know how to retrieve its elements later. The variable can be declared as \`List<Volume>\` in both cases. Its declared type alone cannot tell you whether an operation will need SQL.

## Separate the parent from its collection

An association can be represented by a proxy or by a persistent collection managed by Hibernate. It can carry enough information to find related rows later. Loading the parent does not mean every association has already been read.

~~~sequence
Find|Shelf A|The parent row is available. Its books collection is still uninitialized in this mapping.
Detach|em.clear()|The Java reference survives, but that collection no longer has an active loading context.
Read|books.size()|This operation needs the collection contents here. Hibernate cannot run the missing query and raises an exception.
~~~

## Run the same reading order in your head, twice

Start with a shelf in a live persistence context. Assume the normal lazy collection mapping here, with no special extra-lazy behavior.

**Order A.** Read \`shelf.books.size()\` inside the service. Hibernate can fetch the collection. The size is three. The service ends and its context closes. Reading the size of this already initialized collection again still gives three.

**Order B.** Load only the shelf name. Close the context. Now the JSON writer calls \`shelf.books.size()\` for the first time. The collection needs the missing rows, but it no longer has the session that could obtain them. That is the point at which the exception occurs.

Only the timing changed. A transaction started later for some unrelated work does not automatically reconnect this detached collection. Load the data you need in the unit of work that owns the response.

## Ask before touching the data

~~~unpack
Hibernate.isInitialized(parent.books)
Hibernate|Provider utility class|This class belongs to Hibernate. Other JPA providers may expose different diagnostics.
isInitialized|Static method|Check whether the collection or proxy has already been initialized.
parent.books|Persistent collection|An object can be present while its elements have not been loaded.
~~~

This question is deliberately smaller than “how many books?”. The method checks whether Hibernate has initialized the collection. Expanding the books in a debugger can itself run a getter and fetch data while a session is open. That explains the strange report “it works when I step through it”. Compare the SQL before and after expanding that field.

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
