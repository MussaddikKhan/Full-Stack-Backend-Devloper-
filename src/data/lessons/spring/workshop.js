export default {
  lab: "LoanTest#onlyOneConcurrentRequestWins",
  group: "Build & operate",
  topic: "spring",
  id: "workshop",
  name: "Last-copy checkout",
  title: "Two requests, one book. Who gets the loan?",
  related: ["return-copy"],
  drills: [
    {
      id: "workshop-1",
      section: "Last-copy checkout",
      scenario: true,
      title: "Why can two correct HTTP requests receive different responses?",
      answer:
        "A successful first transaction changes availability. The conditional update in the next transaction cannot match an already claimed copy, so the service reports a conflict.",
      followUp: "What if the first client lost its success response?",
      reply:
        "The checkout service does not know that a retry is the same intent. To return the original receipt add a stored request key scoped to the authenticated user.",
    },
    {
      id: "workshop-2",
      section: "Last-copy checkout",
      scenario: true,
      title: "How do you prove the two writes are atomic?",
      answer:
        "Force the loan insert to fail after the availability update. Once the transaction ends, load the copy separately and assert it is available and no loan exists.",
      followUp: "Does a mock repository prove rollback?",
      reply:
        "No. A mock can prove calls were made. The rollback test needs actual transaction management and a database.",
    },
    {
      id: "workshop-3",
      section: "Last-copy checkout",
      title: "What would change before using this example with real students?",
      answer:
        "Add verified identities, authorization, durable storage, migrations, auditability, duplicate protection, observability and tests against the chosen database.",
      followUp: "Why test the production database separately?",
      reply:
        "Locking, SQL dialect, isolation and error codes can differ from the in-memory database. A passing H2 test alone is insufficient.",
    },
  ],
  body: `Asha and Kabir open the same book page at 9:00. Both screens say “Available”. At 9:01 they both tap Borrow. You have two perfectly valid requests, two correct screens and exactly one physical book. At which line should one of them lose?

## The version that works when you try it alone

Suppose our service first reads the copy and then, if available, writes a loan and marks the copy unavailable. Follow two requests on different threads. Cover the last row and try to predict how many loans we might issue.

| Time | Asha's request | Kabir's request |
| --- | --- | --- |
| 1 | Reads available = true | |
| 2 | | Reads available = true |
| 3 | Creates a loan and changes the flag | |
| 4 | | Acts on the earlier true value |

Without further protection both can issue a loan. The final flag can still be false, which looks completely reasonable in a screenshot. A useful rule to write down is **at most one active loan per physical copy**. Checking the flag alone cannot tell you whether that rule held.

Putting each request in a transaction helps its own changes succeed or fail together. Under common isolation settings it can still leave a gap between reading a fact and acting on it. We need a decision the database can make as one operation.

## What should each student see?

Begin with copy 42 available. For this first walkthrough let Asha finish before Kabir tries. Then send a third request with a blank name.

~~~sequence
Asha|201 Created|A valid name reaches the service. One database row changes from available to unavailable and the loan receives an ID.
Kabir|409 Conflict|The same copy is already out. The update affects zero rows. The service cannot issue another loan.
Blank name|400 Bad Request|The controller validates the incoming data before the service checks availability. An invalid request should never reach the claim step.
~~~

Why does the third caller get 400 when the book is already unavailable? The input check happens before the service tries to claim the copy. We have learned nothing new about the book from that response.

## Make permission to borrow part of the update

Here is the important part of the repository query, written with the entity and field names used in Java.

~~~sql
update BookCopy c
set c.available = false
where c.id = :id and c.available = true
~~~

The placeholder \`:id\` gets the copy number from the method argument. The availability condition inside this update is the protection. The database may change a row only if the number matches **and** the copy is available when the update takes effect. The method \`copies.claim(42)\` returns the number of rows changed.

- **One row** means this transaction claimed the copy. It can now create the loan.
- **Zero rows** means it did not win. A missing copy also matches zero rows. This statement alone cannot tell the two reasons apart.

Under the usual read-committed behavior in this example, a competing update may wait for Asha's transaction. If she commits, the flag is false and Kabir cannot claim it. If her insert fails and the transaction rolls back, the copy is available again. Other isolation policies can report a conflict that the application must handle.

## Trace the files in execution order

1. **LibraryApplication.java** starts Spring and seeds copy 42. The object has an ID and an availability flag.
2. **LoanController.java** maps the URL and reads the body into a record. The borrower name is a dummy label, not authenticated identity. A real service would derive it from a verified account.
3. **LendingService.java** enters one transaction. Both the availability update and the loan insert must succeed.
4. **Copies.java** declares an update using entity and property names. Hibernate translates the JPQL into SQL. A row count of one means this caller won.
5. **Loan.java** points to a BookCopy using a many-to-one association. **Loans.java** inherits the \`save()\` method from JpaRepository. The service returns the generated loan ID.

~~~java
@Transactional
public long borrow(long copyId, String borrower) {
    if (copies.claim(copyId) != 1) {
        throw new Unavailable();
    }
    Loan loan = new Loan(copies.getReferenceById(copyId), borrower);
    return loans.save(loan).getId();
}
~~~

Why use a reference after claiming? The successful update has already established that the copy row exists inside this transaction. The new loan needs its ID for the foreign key. We only need to store the link to that copy. If the next step really needed its title, obtaining a reference alone would not supply the title.

## What if the winner cannot finish?

Asha wins the update. Before her loan is recorded, the database rejects the borrower. Should Kabir get a conflict? Only a **committed** checkout has a lasting claim. The update and the insert belong in the same transaction. If they happen in separate transactions, the update can survive the failed insert. That is the missing book from the previous chapter.

Suppose the controller usually checks the borrower, but an import calls the service directly with a missing name. The database can still refuse to store that loan. A rule protecting the data belongs wherever every path must obey it. Here the required borrower column protects imports as well as web requests.

> Dono screens par “available” dikhna possible hai. Final faisla tab hota hai jab database batata hai ki kis request ne row badli aur uska transaction commit hua.

## Read the rows like a bug report

Suppose the second borrower unexpectedly receives 201. There are three claims to check. Did both calls use copy 42? How many claims changed a row? How many Loan rows were committed? Look at the **combination** of those answers.

| Observation | Where to look next |
| --- | --- |
| Both borrowers get success, one loan stored | Check response mapping and error handling |
| Two loans stored for one copy | Check that the update tests availability and that the service refuses a zero-row claim |
| No loan stored and the copy stays unavailable | Check whether both writes ran inside the same transaction |

Suppose the product owner wants a different message for a missing copy. A zero count alone is insufficient. Decide whether a second lookup is justified, how to handle a change between those statements, and whether the caller is allowed to know that a particular copy exists.

An interviewer might ask, “Would synchronizing the Java method fix it?” A lock on a single service object can coordinate threads that use that very object. With two application servers there are two service objects and two locks. The two requests still meet at the database. That is why the shared decision belongs there.

## What if Asha alone taps twice?

The same conditional update prevents a second active loan, but the second tap may receive a conflict. If her first response was lost, she still has no receipt. Protecting the book and recognizing two attempts at the same request solve different problems. We will return to that distinction when a payment response disappears.

For the optional local example, the route is \`POST /copies/42/loans\` with the JSON body \`{"borrower":"Asha"}\`. The borrower is a dummy name and H2 resets on restart. If you want to compare the story with the source later, \`LoanTest.java\` contains both cases. A failed insert leaves the copy available. Two competing successful inputs produce just one active loan.`,
};
