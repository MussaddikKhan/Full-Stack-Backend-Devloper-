export default {
  topic: "jpa",
  id: "transactions",
  name: "Transactions & locking",
  title: "What a transaction really guarantees",
  related: [
    "transaction",
    "dirty",
    "selfcall",
    "propagate",
    "version",
    "lock",
    "bulk",
    "batch",
    "readonly",
    "loan-service",
  ],
  drills: [
    {
      id: "transactions-1",
      section: "Transactions & locking",
      title:
        "Does saveAndFlush guarantee that another transaction can see the change?",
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
  body: `Borrowing a book changes two things. A copy becomes unavailable and a loan appears in the student’s history. If the second write fails, the first one must not remain committed. Define that boundary in the service that owns the complete operation.

## The book nobody borrowed

At 10 AM the database shows copy 42 available with no active loan. Asha borrows it. At 10:01 the database says the copy is unavailable, but there is no loan to tell the librarian who took it. One write succeeded and the other failed.

~~~sequence
Begin|Available|Start a transaction around the entire borrowing operation. The original state is what we must get back if this operation fails.
First write|Unavailable|The copy is claimed inside the transaction. The operation still has to record the borrower.
Insert fails|Rollback|Undo the claim along with the failed operation. Another request can now borrow the copy. On success we would commit both changes.
~~~

A **transaction** is a group of database operations we ask the database to finish together. This solves the half-finished loan. It leaves a second question. How do we stop two successful callers each believing they own the same copy? We will need to control concurrent updates as well.

## The transaction boundary

~~~java
@Transactional
public void borrow(long copyId, Student member) {
    BookCopy copy = copies.findById(copyId).orElseThrow();
    copy.checkOut();
    loans.save(new Loan(member, copy));
}
~~~

Assume \`checkOut\` rejects an unavailable copy. When a caller enters through the Spring transaction proxy, the default propagation starts a database transaction or joins an existing one. The loaded copy is managed. Hibernate notices its changed state during dirty checking. Both changes participate in the same transaction if the repositories use the same transaction manager and resource.

**Flush** sends pending SQL to the database. **Commit** finalizes the transaction. A constraint may fail at flush or commit after the method body has finished. Even an executed update can still roll back. A service that catches a problem and returns success can mislead the caller.

## Two readers, one old version

Imagine copies 7 and 8 are independent. We should be able to lend them concurrently. For copy 7 itself, two students may read available at version 4. With \`@Version\`, Hibernate can issue an update resembling this one.

~~~sql
UPDATE book_copy
SET available = false, version = 5
WHERE id = 7 AND version = 4;
~~~

The first transaction changes a row. After that commit the second cannot match version 4. The provider detects a conflict. Roll back the failed attempt, including any inserted loan, and return a clear conflict response. Do not retry blindly: the business fact may have changed.

## Choose a strategy

Optimistic locking lets work proceed and checks for conflicting edits at write time. Under high contention many attempts can be wasted. Pessimistic locking can reserve the row earlier so competing writers wait. Waiting also has a cost. Bound lock times, acquire multiple rows in a consistent order and keep network calls out of the transaction.

A database constraint can provide a final guard. In PostgreSQL a unique index on copy_id where returned_at is null permits only one active loan per physical copy, while preserving history.

## Prove that a failure really undid the claim

Force the loan insert to fail after the copy has been marked unavailable. Allow the service call to end. Use a **fresh transaction** to read the copy and count its loans. The expected pair is available and zero loans. A copy still marked unavailable means we must investigate the transaction boundary.

Start at the caller. Spring normally puts a wrapper, called a proxy, in front of a managed service. The wrapper handles starting or joining a transaction. A direct call through \`this.borrow()\` inside the same object skips that wrapper. The inner annotation alone may therefore have no effect.

Next inspect how the failure leaves the method. If the code catches an exception and returns “failed” like an ordinary success, Spring may have no reason to roll back unless rollback has already been requested. By default an unchecked exception escaping the transactional call triggers rollback, while a checked exception generally needs an explicit rollback rule.

Finally run two independent transactions against the same available copy. Hold the first open while the second tries to claim it. After completion, verify one active loan, its actual borrower and an unavailable copy. One test checks failure halfway through a request. The other checks interference between requests.`,
};
