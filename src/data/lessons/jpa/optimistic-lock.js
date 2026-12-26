export default {
  id: "optimistic-lock",
  topic: "jpa",
  group: "JPA transactions",
  name: "Version conflicts",
  title: "Two librarians edit the same shelf. Whose update wins?",
  lab: "PersistenceTest#lostUpdateDetected",
  drills: [
    {
      id: "optimistic-lock-1",
      section: "Version conflicts",
      title: "Who increments the version field?",
      answer:
        "The persistence provider normally manages it when synchronizing versioned changes. Application code should treat it as a concurrency token.",
      followUp: "Can I use it as the public ID?",
      reply: "No. The ID remains stable while the revision changes.",
    },
    {
      id: "optimistic-lock-2",
      section: "Version conflicts",
      title: "Why did a stale edit succeed despite @Version?",
      answer:
        "The service may have loaded a fresh row and applied an old request without checking the version the user saw. Another possibility is a bulk statement that omitted version checks.",
      followUp: "Which test exposes the first mistake?",
      reply:
        "Load two forms, submit one, then submit the old form through a new HTTP request and verify the conflict.",
      scenario: true,
    },
    {
      id: "optimistic-lock-3",
      section: "Version conflicts",
      title: "Is a retry always appropriate after an optimistic conflict?",
      answer:
        "Only if the operation can safely be recomputed against fresh state. A human editing text may need to compare both versions.",
      followUp: "What status could the API return?",
      reply:
        "Use 412 for a failed If-Match precondition or a documented conflict response such as 409 for a business version check.",
    },
  ],
  related: ["version", "lock"],
  check: [
    "Both transactions read the same version. The first commits. What should the second stale update do?",
    1,
    ["Overwrite the first automatically", "That loses an edit."],
    ["Report a conflict", "The old version predicate no longer matches."],
    [
      "Wait for the user to close the browser",
      "The transaction is a database operation, not the whole editing session.",
    ],
  ],
  body: `Asha loads shelf A. Dev opens it a minute later. Asha changes its name to B, Dev changes it to C. Both requests have valid input and both users have permission. If C silently overwrites B, validation and login will not tell you what went wrong.

## Put the observed version in the write

Add \`@Version Long revision;\` to the entity. Hibernate manages this value. Imagine both users read revision 5. At synchronization the provider can produce SQL shaped like this.

~~~sql
update shelves
set name = 'B', revision = 6
where id = 42 and revision = 5
~~~

The row match is the critical part. Another transaction cannot successfully apply the same old version predicate after the first change commits. The actual provider may bind parameters, use a different starting value or report the conflict at a later boundary.

~~~sequence
Both load|Version 5|Two persistence contexts hold separate Java objects representing the same database row.
Asha writes|Version 6|One row matches the condition. The transaction commits B and advances the version.
Dev writes|0 rows|No row has this ID and the old revision. Hibernate detects a stale update instead of silently storing C.
~~~

## Why the test uses two EntityManagers

One context normally reuses the managed object for a given identity. Reading the same entity twice from that context cannot simulate two independent editors. The lab creates two contexts, begins two transactions and reads both copies before committing the first change. No thread sleeps are required.

~~~java
first.name = "B";
a.getTransaction().commit();
second.name = "C";
assertThrows(OptimisticLockException.class, b::flush);
~~~

A failed transaction needs rollback. A retry should load current state in a new transaction and reconsider the user's intent. Repeating “write C” would simply hide the conflict we worked to detect.

## Include the browser in the design

A form might submit only the name minutes later. If the service loads the newest entity and applies the stale form without checking the user's original version, the provider only sees a fresh entity. Include a version in the command or use an ETag and \`If-Match\`. Reject obsolete input and also keep the entity version check for races between your read and flush.

> User ne form khola tha tab ka version chahiye. Sirf save ke waqt latest version padh liya toh purane form ka pata nahi chalega.

## Decide when to wait instead

A pessimistic write lock asks the database to restrict conflicting access while a short transaction decides what to do. This can reduce repeated conflicts under heavy contention, but increases waiting and can contribute to deadlocks. Never keep it open while a user thinks. For a simple last-copy rule, one conditional update with an affected-row check can be clearer than either editing pattern.`,
};
