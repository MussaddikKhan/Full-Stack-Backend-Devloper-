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
  body: `A librarian changes shelf A to B in the debugger. The field clearly says B. One method later it is A again. The transaction did not throw an exception. Look for a method that copies values in the opposite direction.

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

## Flush is only one checkpoint

One transaction can flush more than once. A query under AUTO flush mode may require pending changes to become visible to the query. Inserts needing generated identifiers may also occur earlier than expected. A constraint problem may surface during flush or later at commit. If the transaction rolls back, successful transactional updates can be undone.

> SQL log mein UPDATE dekh kar ye mat bolo ki data pakka save ho gaya. Pehle dekho transaction commit hua ya rollback.

## Diagnose after an unexpected update

Inspect whether the service loaded the entity in a write transaction, whether an earlier call cleared the context and whether a later refresh replaced the edit. Check SQL and transaction completion together. \`@Transactional(readOnly = true)\` communicates a read intention and may enable optimizations. Do not depend on it as an authorization rule or as a universal database write prohibition.

In the test remove the refresh. The assertion expecting A should fail before C is assigned. Remove only the final clear instead and the last assertion can become weaker because it might inspect the same object.`,
};
