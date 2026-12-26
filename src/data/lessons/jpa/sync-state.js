export default {
  id: "sync-state",
  topic: "jpa",
  group: "JPA fundamentals",
  name: "Dirty checking, flush & refresh",
  title: "When does a Java field change turn into SQL?",
  lab: "PersistenceTest#refreshAndFlush",
  drills: [
    {
      id: "sync-state-1",
      section: "Dirty checking, flush & refresh",
      title: "Why can find() return an object without a SELECT?",
      answer:
        "The persistence context already knows a managed instance for the same entity type and identifier. A normal find can reuse it.",
      followUp: "How do I intentionally reload its database state?",
      reply:
        "Call refresh on the managed instance, understanding that unsaved changes can be overwritten.",
    },
    {
      id: "sync-state-2",
      section: "Dirty checking, flush & refresh",
      title: "When is saveAndFlush() useful?",
      answer:
        "It can force synchronization before continuing, for example to surface an immediate constraint violation earlier in a transaction.",
      followUp: "Can I announce success to another service right then?",
      reply:
        "No. Commit may still fail. Coordinate external effects with the final transaction outcome.",
      scenario: true,
    },
    {
      id: "sync-state-3",
      section: "Dirty checking, flush & refresh",
      title: "What happens if the transaction rolls back after a flush?",
      answer:
        "The database undoes its transactional work. Existing Java object fields may still contain the attempted values.",
      followUp: "What should I show the next caller?",
      reply:
        "Start from a fresh transaction and reload authoritative data instead of reusing failed state.",
    },
  ],
  related: ["dirty", "readonly"],
  check: [
    "An edit sets B and refresh() runs before any synchronization. The row still contains A. What is in the managed object?",
    0,
    ["A", "Refresh copies database state back into the object."],
    ["B", "An unflushed edit can be overwritten."],
    ["Null", "Refresh does not detach or delete the object."],
  ],
  body: `The debugger says the shelf name is B. A moment later it says A again. Nobody assigned A in your method. The database log shows an UPDATE for C. To solve this mystery, keep two columns on paper, one for Java and one for the row.

## A field assignment has an address

When you write \`managed.name = "B"\`, Java changes memory in this process. The database may be running on a different machine. Before it can know about B, something must send it a command.

Hibernate can remember the state it originally loaded and compare it with the current managed object later. That gives the application time to make several related changes in memory. It also creates a short period when asking “what is the name?” has more than one honest answer.

For the next example, assume a managed shelf loaded as A, an open write transaction and no intervening query or automatic flush before the refresh.

## Draw the arrows

~~~sequence
Change|A → B|The application changes a managed Java field. The database can still contain A because this edit has not been synchronized yet.
Refresh|B → A|The provider reloads the row into the managed object. The local unflushed B is overwritten.
Flush|A → C|A new edit sets C. Flush synchronizes changes through SQL. A fresh lookup inside this transaction sees C.
~~~

The persistence context can delay writes. Hibernate often keeps an original snapshot and compares it with the current persistent state when flushing. This is **dirty checking**. Enhanced classes can also help track changes. There need not be an SQL statement for every individual setter.

## Name the three operations

~~~java
managed.name = "B";
em.refresh(managed);
managed.name = "C";
em.flush();
em.clear();
~~~

\`refresh()\` loads database state into a managed instance. \`flush()\` sends pending changes towards the database. \`clear()\` detaches the context's managed objects. Reloading after clear tests the stored representation instead of simply receiving the same instance again.

## Read those five lines twice

| After this line | Value on the Java object | Row as seen inside this transaction |
| --- | --- | --- |
| Assign B | B | A |
| \`em.refresh(managed)\` | A | A |
| Assign C | C | A |
| \`em.flush()\` | C | C |
| \`em.clear()\` | C on a detached object | C |

The refresh explains the missing B. The clear explains why another assignment to that old object would no longer schedule a write. Notice that the variable is still called \`managed\` after clear. Java does not rename variables when their relationship to a framework changes.

Now swap the last two operations. If you clear the context **before** flushing and no previous flush sent C, you have just discarded the pending edit. A later flush has no managed shelf waiting to be updated. The name can remain A.

## Flush is only one checkpoint

One transaction can flush more than once. A query under AUTO flush mode may require pending changes to become visible to the query. Inserts needing generated identifiers may also occur earlier than expected. A constraint problem may surface during flush or later at commit. If the transaction rolls back, successful transactional updates can be undone.

> SQL log mein UPDATE dekh kar ye mat bolo ki data pakka save ho gaya. Pehle dekho transaction commit hua ya rollback.

## Diagnose after an unexpected update

Inspect whether the service loaded the entity in a write transaction, whether an earlier call cleared the context and whether a later refresh replaced the edit. Check SQL and transaction completion together. \`@Transactional(readOnly = true)\` communicates a read intention and may enable optimizations. Do not depend on it as an authorization rule or as a universal database write prohibition.

If we omit the refresh in the example, B remains visible until C replaces it. If we omit only the final clear, a lookup by ID can give us the very same managed object. Seeing C twice in Java then tells us less than we might think about the stored row.

## What would the second librarian see?

Assume another transaction reads at READ COMMITTED, which prevents dirty reads. After our flush but before our commit, that second reader cannot rely on seeing C. Depending on the database and the kind of read, it might see the previous committed value or wait. If we roll back, the update will never become a committed C.

That is the answer to “Can I call \`saveAndFlush()\` so another service sees my change immediately?” Sending SQL earlier inside an outer transaction still leaves the outer transaction in charge of the final commit.`,
};
