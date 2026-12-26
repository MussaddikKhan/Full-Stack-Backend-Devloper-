export default {
  lab: "LoanTest#onlyOneConcurrentRequestWins",
  group: "JPA transactions",
  topic: "jpa",
  id: "transactions",
  name: "Transactions & locking",
  title: "What a transaction really guarantees",
  related: ["transaction", "loan-service"],
  drills: [
    {
      id: "transactions-1",
      section: "Transactions & locking",
      title:
        "Does books.saveAndFlush(book) guarantee that another transaction can see the change?",
      answer:
        "It requests synchronization with the database. If an outer transaction remains open, its writes may still be uncommitted and invisible to another reader.",
      followUp: "What test would distinguish the two?",
      reply:
        "Read using a separate connection before and after commit at ordinary read committed isolation.",
    },
    {
      id: "transactions-2",
      section: "Transactions & locking",
      scenario: true,
      title: "Why can publishing an event inside a transaction be unsafe?",
      answer:
        "The consumer might act before the transaction commits, or the transaction might roll back after the publish. Publishing after commit alone still leaves a crash gap.",
      followUp: "How can the intent survive a crash?",
      reply:
        "Write an outbox row with the business changes, then publish asynchronously with duplicate-safe handling.",
    },
  ],
  body: `Suppose your manager asks, “Can you guarantee that we never lend the same book twice?” You point to \`@Transactional\`. She asks a smaller question. “What exactly does that guarantee if two people borrow at the same time?”

## The book nobody borrowed

At 10 AM the database shows copy 42 available with no active loan. Asha borrows it. At 10:01 the database says the copy is unavailable, but there is no loan to tell the librarian who took it. One write succeeded and the other failed.

~~~sequence
Begin|Available|Start a transaction around the entire borrowing operation. The original state is what we must get back if this operation fails.
First write|Unavailable|The copy is claimed inside the transaction. The operation still has to record the borrower.
Insert fails|Rollback|Undo the claim along with the failed operation. Another request can now borrow the copy. On success we would commit both changes.
~~~

A **transaction** is a group of database operations we ask the database to finish together. This solves the half-finished loan. It leaves a second question. How do we stop two successful callers each believing they own the same copy? We will need to control concurrent updates as well.

## Four different promises in the word ACID

You might hear that databases provide ACID transactions. Instead of reciting the four words, ask four questions about copy 42.

| Question | Property | What to look for |
| --- | --- | --- |
| Can the claim survive a failed loan insert in the same rolled-back transaction? | Atomicity | Both changes are undone together |
| Can a loan reference a student that does not exist? | Consistency | A declared foreign key can enforce that rule |
| Can another checkout interfere while this one is running? | Isolation | The isolation level and the operations we choose decide what is possible |
| After a successful commit, should a restart lose the loan? | Durability | A durable database preserves committed changes under its configured guarantees |

Two qualifications matter. The database cannot invent a missing business rule. If you never enforce the one-active-loan rule, two perfectly valid inserts might both commit. And the temporary in-memory database in the teaching application is deliberately discarded at restart. Use persistent storage when you need the last promise across restarts.

## The transaction boundary

~~~java
@Transactional
public void borrow(long copyId, Student member) {
    BookCopy copy = copies.findById(copyId).orElseThrow();
    copy.checkOut();
    loans.save(new Loan(member, copy));
}
~~~

Assume \`copy.checkOut()\` rejects an unavailable copy. When a caller enters through the Spring transaction proxy, the default propagation starts a database transaction or joins an existing one. The loaded copy is managed. Hibernate notices its changed state during dirty checking. Both changes participate in the same transaction if the repositories use the same transaction manager and resource.

**Flush** sends pending SQL to the database. **Commit** finalizes the transaction. A constraint may fail at flush or commit after the method body has finished. Even an executed update can still roll back. A service that catches a problem and returns success can mislead the caller.

## What does isolation change?

Say Asha has set the flag to unavailable but has yet to commit. Kabir sees that uncommitted value and gives up. Asha then rolls back. Kabir acted on something that never became permanent. That is a **dirty read**. READ COMMITTED prevents it.

Now let Kabir read “available”. Asha commits her checkout. Kabir reads again in the same transaction and now sees “unavailable”. If allowed by the isolation level, that change between two reads of the same row is a **non-repeatable read**.

Finally, Kabir counts all available copies on shelf 5. Another user commits a new copy on that shelf. Repeating the same search now returns an additional matching row. That new member of the result set is a **phantom**.

Database engines implement isolation differently. Even a stable view of old data does not give a customer a reservation. We still need a rule that decides whether a write based on an earlier observation may succeed.

> Ek checkout aadha reh gaya, toh dono writes ek transaction mein thi ya nahi dekho. Do logon ko ek hi copy mil gayi, toh dekho dono ko claim karne ki permission kaise mil gayi. Dono bugs alag hain.

## Two readers, one old version

Imagine copies 7 and 8 are independent. We should be able to lend them concurrently. For copy 7 itself, two students may read available at version 4. With \`@Version\`, Hibernate can issue an update resembling this one.

~~~sql
UPDATE book_copy
SET available = false, version = 5
WHERE id = 7 AND version = 4;
~~~

The first transaction changes a row. After that commit the second cannot match version 4. The provider detects a conflict. Roll back the failed attempt, including any inserted loan, and return a clear conflict response. Check the new availability before deciding whether another attempt makes sense.

## Choose a strategy

Optimistic locking lets work proceed and checks for conflicting edits at write time. Under high contention many attempts can be wasted. Pessimistic locking can reserve the row earlier so competing writers wait. Waiting also has a cost. Bound lock times, acquire multiple rows in a consistent order and keep network calls out of the transaction.

A database constraint can provide a final guard. In PostgreSQL a unique index on copy_id where returned_at is null permits only one active loan per physical copy, while preserving history.

## Prove that a failure really undid the claim

Force the loan insert to fail after the copy has been marked unavailable. Allow the service call to end. Use a **fresh transaction** to read the copy and count its loans. The expected pair is available and zero loans. A copy still marked unavailable means we must investigate the transaction boundary.

Start at the caller. Spring normally puts a wrapper, called a proxy, in front of a managed service. The wrapper handles starting or joining a transaction. A direct call through \`this.borrow()\` inside the same object skips that wrapper. The inner annotation alone may therefore have no effect.

Next inspect how the failure leaves the method. If the code catches an exception and returns “failed” like an ordinary success, Spring may have no reason to roll back unless rollback has already been requested. By default an unchecked exception escaping the transactional call triggers rollback, while a checked exception generally needs an explicit rollback rule.

Finally run two independent transactions against the same available copy. Hold the first open while the second tries to claim it. After completion, verify one active loan, its actual borrower and an unavailable copy. One test checks failure halfway through a request. The other checks interference between requests.

## What if a receipt email fails?

The database can undo a loan insert. It cannot recall an email a third party already delivered. If we send email first and the database fails later, Asha has a receipt for a loan that never existed. Record the loan and a pending notification together. A worker can deliver the notification after commit. Give it a stable ID so a retry can be recognized if the worker loses the delivery response.`,
};
