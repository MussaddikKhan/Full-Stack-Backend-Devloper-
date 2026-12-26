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

## Start without a version number

Both editors see “History”. Asha changes it to “Indian history”. Dev corrects a spelling on his old screen and submits “World history”. The database receives a request to change the name of shelf 42.

~~~sql
update shelves set name = 'World history' where id = 42
~~~

Ask what the database actually knows. Shelf 42 still exists. The statement contains no evidence of what Dev saw. The database can do exactly what he asked and erase Asha's change. This is a **lost update**.

Start the story again with a revision number printed beside the shelf name. Imagine the form now says “apply this edit only if the shelf is still the revision I read”. That sentence explains optimistic locking. We allow both editors to work and check their assumption when saving.

For the trace below, shorten the old name to A and the two proposed names to B and C. Both editors started at revision 5.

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

## Read the zero in “zero rows updated”

Imagine the same conditional update returns zero. It does not necessarily mean the database is broken. Maybe the row exists at revision 6. Maybe it was deleted. Both make the old instruction impossible to satisfy. Hibernate expected to modify one versioned row and could not. The failed version check is what protects the earlier edit.

The version also catches a less obvious case. Someone changes A to B and then deliberately changes it back to A. The text on your old screen matches again. The revision has advanced twice. Comparing only the visible name would miss both intervening changes.

## Why two editing sessions matter

One context normally reuses the same managed object for a given identity. Asking it twice for shelf 42 gives us two references to one object. To understand two editors, follow two independent contexts.

~~~sequence
Both read|Revision 5|Asha and Dev each receive an independent copy of the shelf at revision 5.
Asha saves|Revision 6|Her update matches one row. The row now carries B and revision 6 after commit.
Dev saves|Zero matches|Dev’s update asks for revision 5. Hibernate detects the missing match and can report OptimisticLockException at flush or commit.
~~~

A failed transaction needs rollback. A retry should load current state in a new transaction and reconsider the user's intent. Repeating “write C” would simply hide the conflict we worked to detect.

## Include the browser in the design

A form might submit only the name minutes later. If the service loads the newest entity and applies the stale form without checking the user's original version, the provider only sees a fresh entity. Include a version in the command or use an ETag and \`If-Match\`. Reject obsolete input and also keep the entity version check for races between your read and flush.

> User ne form khola tha tab ka version chahiye. Sirf save ke waqt latest version padh liya toh purane form ka pata nahi chalega.

## Decide when to wait instead

A pessimistic write lock asks the database to restrict conflicting access while a short transaction decides what to do. This can reduce repeated conflicts under heavy contention, but increases waiting and can contribute to deadlocks. Never keep it open while a user thinks. For a simple last-copy rule, one conditional update with an affected-row check can be clearer than either editing pattern.

## Give the losing editor a useful choice

If Dev's request carries an outdated \`If-Match\` value, an API can return 412. If the conflict was expressed through an application revision in the body, the API may document 409. A useful screen keeps Dev's draft, reloads the current name and explains which field changed. Dev can then send a fresh decision based on the current revision.

Now replace “rename this shelf” with “add one view to the counter”. A deliberate atomic increment in the database can preserve both independent views. Automatically replaying a rename has a very different meaning. The operation the user intended determines which retry is safe.`,
};
