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

## Common surprises

A call from one method to another through \`this\` bypasses the ordinary Spring proxy. An annotation on the inner method might never start the intended new transaction. A checked exception also need not trigger rollback under default rules. Choose a rollback policy and test it explicitly.

> SQL log mein UPDATE dikh gaya matlab commit hua, aisa nahi hai. Doosri transaction se dobara padh ke dekho.

Write a test that forces insertion to fail, lets the transaction finish, then queries the copy from a fresh transaction. Test race conditions with two separate transactions. A single test transaction cannot reproduce two independent checkouts.`,
};
