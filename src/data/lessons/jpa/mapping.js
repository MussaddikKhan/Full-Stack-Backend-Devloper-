export default {
  topic: "jpa",
  id: "mapping",
  name: "JPA & Hibernate basics",
  title: "From a Java object to a database row",
  related: [
    "provider",
    "entity",
    "lifecycle",
    "merge",
    "value",
    "cache",
    "finder",
    "inheritance",
    "enum",
  ],
  drills: [
    {
      id: "mapping-1",
      section: "JPA & Hibernate basics",
      title: "Is a persistence context the same thing as a connection pool?",
      answer:
        "No. A persistence context tracks managed entities and identity. A connection pool lends and recycles database connections.",
      followUp: "Does closing one transaction always destroy the connection?",
      reply:
        "A pooled connection is normally returned for reuse when released. A later transaction can use the same physical connection.",
    },
    {
      id: "mapping-2",
      section: "JPA & Hibernate basics",
      scenario: true,
      title: "Why can a repository save call run a SELECT before an INSERT?",
      answer:
        "Spring Data may treat an entity with a preassigned ID as existing and use merge. The provider may look for existing state first.",
      followUp: "What would you inspect?",
      reply:
        "Check the entity’s ID assignment, nullable version and new-state detection. Measure actual SQL instead of assuming a particular statement count.",
    },
  ],
  body: `You create a Book in Java and set its title. The process exits. Where did the book go? An ordinary Java object lives in memory. Persistence is the work of storing its state somewhere that survives the process.

## Follow one book through a restart

Create an object for Dune and put it in a Java list. Exit the application. A new process starts with a new list. To keep the title, we need to store the book somewhere the next process can read it. Here we assume a database whose files survive restarts.

~~~sequence
Java object|Book 7|The in-memory object has an ID of 7 and the title Dune. Changing its title in plain Java affects that object.
Stored row|7 · Dune|A mapping connects fields to database columns. The application saves the book and successfully commits the database change.
New process|Book 7|Look up row 7 again. A newly created Java object can represent the same stored book even though it occupies different memory.
~~~

That last distinction comes up in interviews. The **database identity** is the ID of the row. Java’s \`==\` checks whether two references point to the very same object. One book can be represented by different objects in different requests.

## Separate the names

JDBC is the Java API for obtaining database connections, sending SQL and reading results. With JDBC you might select two columns, move the result cursor and manually build a Book object. That explicit control is useful, but the same mapping work repeats across many tables.

**Jakarta Persistence**, commonly called JPA, defines a standard contract for describing mappings and managing entities. **Hibernate** implements that contract. **Spring Data JPA** can supply repository implementations that use it. You can still inspect the generated SQL and use a direct query for specialized reports.

~~~flow
Service|BookService|The use case chooses a transaction boundary and asks for a book by ID.
Repository|Spring Data|A generated repository delegates the lookup to persistence infrastructure.
Provider|Hibernate|The persistence context is checked. If needed, Hibernate generates SQL and binds parameters through JDBC.
Database|A row|The database executes the query. The provider turns the returned columns into managed entity state.
~~~

## Map a minimal entity

~~~java
@Entity
@Table(name = "books")
class Book {
    @Id @GeneratedValue
    private Long id;

    @Column(nullable = false)
    private String title;

    protected Book() {}
    Book(String title) { this.title = title; }
    void rename(String title) { this.title = title; }
}
~~~

This sketch uses \`jakarta.persistence\` imports. The ID represents database identity. The provider needs a suitable no-argument constructor to create instances when loading rows. The annotations describe how the class maps to a table. In a real deployment explicit migrations should create the actual constraints.

A Java object with no persistent identity yet is **new**. Calling persist within a transaction makes it managed. The provider may insert now or later, depending partly on how the ID is generated. A managed instance has a relationship with a **persistence context**, which tracks entities for a unit of work.

## Walk a change through the context

Imagine transaction one loads book 7 twice using find. With the same context it normally gets the same managed object for that identity. Rename the book through the first reference and the second sees the change too. When the context flushes, the provider can issue an update. A committed transaction makes the change durable under the database’s guarantees.

After the context closes the object is detached. Editing a detached object does not automatically write SQL. Merge copies state into a managed instance and returns it. Blindly merging an incomplete web request can overwrite fields the user never saw. Load the existing row and apply only permitted edits.

> Entity pe setter chalna aur database mein change commit hona alag events hain.

## Follow the object after the transaction ends

Two copies of Dune can have the same title. Their database IDs give you a way to distinguish the rows. An address that belongs entirely to one member might be stored as a value on that member instead. Ask whether you need to find and update this thing independently before choosing its mapping.

For the book, keep a timeline of what the persistence context knows. This context is the set of entities the current unit of work is tracking.

| State | What happened to the book? | What follows? |
| --- | --- | --- |
| New | You constructed a Book | Changing it only changes a Java object |
| Managed | The context began tracking it through a load or persist operation | Changes can be written when the context flushes |
| Detached | The context was cleared or closed | Editing this old reference alone schedules no change |
| Removed | You asked the context to delete a managed entity | Deletion participates in the transaction |

Suppose the SQL log shows DELETE and a later operation fails. The transaction may roll back. Start a new transaction and look up the book’s ID. If the row is still present, the delete was sent but never committed. That is why a method returning normally and a durable change are separate observations.`,
};
