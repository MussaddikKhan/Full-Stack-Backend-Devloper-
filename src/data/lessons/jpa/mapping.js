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

## Choose what has its own identity

Two book rows can have the same title. A Book therefore has its own ID. An address tied solely to a member might be embedded as columns on the member instead. An entity’s lifecycle and a value’s ownership are design decisions. Pick them before selecting annotations.

Try drawing the states new, managed, detached and removed. Removing a managed book schedules deletion. Ask what happens if the surrounding transaction rolls back before promising the user that the record is gone.`,
};
