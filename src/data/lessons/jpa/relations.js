export default {
  lab: "PersistenceTest#orphanRemoval",
  group: "JPA associations",
  topic: "jpa",
  id: "relations",
  name: "Associations & ownership",
  title: "Model a library using relationships",
  related: ["relation", "joinentity"],
  drills: [
    {
      id: "relations-1",
      section: "Associations & ownership",
      title: "When is a direct many-to-many mapping reasonable?",
      answer:
        "A simple association with no independent attributes or lifecycle can use a join table. Once the link needs position, dates or status, an explicit entity is usually easier to manage.",
      followUp: "How would you prevent duplicate author credits?",
      reply:
        "Use a database unique constraint on the pair of IDs if a single credit per author and book matches the business rule.",
    },
    {
      id: "relations-2",
      section: "Associations & ownership",
      scenario: true,
      title:
        "Why do bidirectional relationships sometimes produce endless JSON?",
      answer:
        "The serializer follows student to loans and each loan back to student. That can repeat or trigger unexpected database access.",
      followUp: "How can you control response size?",
      reply:
        "Return a DTO with specific fields and a paged collection or link to more results. Avoid exposing arbitrary entity navigation.",
    },
  ],
  body: `One student borrows many books. One book may be borrowed many times over its lifetime. Drawing a direct many-to-many line between Student and Book loses the most useful data. When did the loan start? Which physical copy left? Has it come back?

## Give each physical copy a barcode

The catalog lists Dune once. The librarian places two copies on the shelf, marked 42 and 43. Asha takes 42 and Kabir takes 43. If a program marks the entire title as “borrowed”, it will refuse Kabir even though he is holding an available copy.

~~~sequence
Title|Dune|One Book stores the title and edition. Both physical copies refer to this same book.
Physical item|42 and 43|Two BookCopy rows have their own identifiers. Availability can change separately for each copy.
Event|Asha → 42|A Loan connects one borrower to one copy for a period of time. Returning it closes the event and preserves the history.
~~~

A month later Kabir might borrow 42. That creates another loan with its own date. Over its lifetime, one copy can have **many loans**. Read the relationship in reverse and each loan refers to **one copy**. That is where the words many-to-one come from.

## Give the relationship a name

Separate the catalog title from each physical copy. Book describes an edition. BookCopy has a barcode and refers to its book. Loan records one checkout with a student, a copy, a due date and an optional return time.

| Table | One row means | Important columns |
| --- | --- | --- |
| book | A catalog entry | id, isbn, title |
| book_copy | A physical item | id, book_id, barcode |
| student | A library member | id, name |
| loan | One borrowing event | id, student_id, copy_id, due_at, returned_at |

Each loan row points to one student. Many loan rows can carry the same student ID. From Loan the relationship is many-to-one. Looking back from Student it is one-to-many. Both descriptions refer to the same foreign key.

## Understand the owning side

~~~java
// On Loan
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "student_id")
private Student student;

// On Student, only if this navigation is useful
@OneToMany(mappedBy = "student")
private List<Loan> loans = new ArrayList<>();

void addLoan(Loan loan) {
    loan.setStudent(this);
    loans.add(loan);
}
~~~

\`mappedBy\` names the Java attribute on the owning side. Here the Loan.student field controls the foreign key. Adding only to the inverse collection can make the object graph look correct until it is reloaded. Set the owning reference as well. The helper synchronizes both in-memory directions. Actual persistence still requires an appropriate persist operation or cascade.

For a student with years of history, loading the entire collection just to show one page is expensive. Keep the loan-to-student link and query loans by student ID when reverse navigation is unnecessary.

## Decide what deletion means

Cascade tells the provider which operation to propagate. A purchase order may own its private draft lines. Removing a line might legitimately delete it. A student does not own the historical existence of every library loan. Deleting a student should not silently erase the audit trail.

Orphan removal is about a child removed from its owning relationship. It is distinct from deleting the parent. For shared authors and historical loans, decide retention first.

> Foreign key kis table mein likhni hai? Pehle ye draw karo. Uske baad mappedBy ka naam yaad karna aasaan ho jaata hai.

## Catch a relationship that disappears after restart

You add a Loan to the student’s Java collection and see it on the screen. After a reload the loan is missing. The original list proved only that a Java object changed. Inspect the column that should connect the rows.

1. Start with student 3 and copy 42. Create a loan and set its student reference. Keep the student’s collection in sync too.
2. Save the changes and call \`entityManager.flush()\` to send pending work to the database. A required student column that is still null can fail here.
3. Call \`entityManager.clear()\` to stop reusing the same managed objects. Read the loan by ID again and confirm the stored student and copy IDs are 3 and 42.
4. For a durability check, commit and read again in a separate transaction. Then create a second loan for copy 43 and verify the two timestamps independently.

If only the original list looked right, inspect the owning side first. For a normal Loan-to-Student mapping the loan carries the foreign key. Changing only the inverse collection can leave the database with no new link to save.`,
};
