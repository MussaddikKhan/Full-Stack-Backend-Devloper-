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

## Read the same three rows in two directions

Imagine these are the entire contents of the loan table. A dash means the book has yet to be returned.

| Loan | Student | Copy | Borrowed | Returned |
| --- | --- | --- | --- | --- |
| 101 | 3 | 42 | 1 June | 6 June |
| 102 | 3 | 43 | 2 June | — |
| 103 | 8 | 42 | 7 June | — |

Start with student 3. Follow all rows with that student number and you get loans 101 and 102. Now start with loan 103. Follow its student number and you reach exactly one student, number 8. You have just read a one-to-many and a many-to-one without adding a second column.

Next ask how many people have borrowed copy 42. Two. Now ask how many people **currently** have it. One. The mapping tells us how rows are connected. The condition on the return date tells us which connected rows we mean. No relationship annotation by itself enforces “only one open loan”.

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

~~~unpack
@OneToMany(mappedBy = "student")
@OneToMany|Relationship|A single student can be linked to several loans.
mappedBy|Mapping option|Look at the other side to find which Java attribute controls this relationship.
"student"|Java field name|Open the Loan class and find its student field. That is where the join column is declared.
~~~

## A field called student, a column called student_id

Look at the quoted words in the mapping. \`@JoinColumn(name = "student_id")\` is about storage. It names a column in the loan table. The value of \`mappedBy\` is about the other Java object. It must name the field or property that describes the link.

Suppose we rename \`Loan.student\` to \`Loan.borrower\` but keep the database untouched. The join column can still be called \`student_id\`. The other side must now say \`mappedBy = "borrower"\`. That one refactoring is a good way to remember which name belongs where.

What if you remove the list from Student entirely? The foreign key is still there. A repository can still find loans for student 3. You lose the convenience of following the link directly from a Student object, which may be an excellent trade when history spans thousands of rows.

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
