export default {
  id: "bulk-state",
  topic: "jpa",
  group: "Hibernate internals",
  name: "Bulk updates & stale data",
  title: "The database says B. Why does find() still show A?",
  lab: "PersistenceTest#bulkUpdate",
  drills: [
    {
      id: "bulk-state-1",
      section: "Bulk updates & stale data",
      title: "Will calling clear() undo a bulk update?",
      answer:
        "No. It detaches the managed objects. The transaction controls whether the database change commits.",
      followUp: "What can clear() lose?",
      reply: "Unflushed changes held only in managed objects can be discarded.",
    },
    {
      id: "bulk-state-2",
      section: "Bulk updates & stale data",
      title: "Why did an audit listener miss thousands of updates?",
      answer:
        "Bulk JPQL acts on rows directly and need not invoke per-entity lifecycle callbacks. A listener designed for entity changes may never run.",
      followUp: "How should the batch be audited?",
      reply:
        "Record explicit job metadata and affected counts in the same transaction or use a suitable database auditing design.",
      scenario: true,
    },
    {
      id: "bulk-state-3",
      section: "Bulk updates & stale data",
      title: "Is saveAll() proof that JDBC batching happened?",
      answer:
        "No. Repository method shape does not guarantee a driver batch. Provider configuration, statement grouping and identifier generation matter.",
      followUp: "What should I measure?",
      reply:
        "Inspect executed batches and round trips with representative inputs, alongside heap usage and transaction duration.",
    },
  ],
  related: ["bulk", "batch", "cache"],
  check: [
    "After a bulk rename, which operation reloads the same managed object from the database?",
    0,
    ["refresh(cached)", "Its state is overwritten from the row."],
    ["clear() alone", "It detaches without rewriting the existing object."],
    ["Calling the getter again", "The getter can still read the stale field."],
  ],
  body: `An administrator renames a shelf with a bulk update. The driver reports one affected row. A subsequent lookup in the same transaction returns its old name. You suspect an eventual consistency problem. First check whether that lookup even reached the database.

## Compare two write paths

Editing a managed entity gives the persistence context a change to track. A bulk JPQL update targets matching database rows directly. The provider does not walk every Java instance and rewrite its fields to match. The two paths can leave memory and database state temporarily different.

~~~sequence
Read|A in memory|find() loads a Shelf and keeps it in the current persistence context.
Bulk write|B in database|The update matches one row. The existing Java object's name is still A.
Read again|A, then B|An ordinary find() reuses the managed instance. refresh() reads the updated state into it.
~~~

## Reproduce the stale result

~~~java
Shelf cached = em.find(Shelf.class, id);
int changed = em.createQuery(
    "update Shelf s set s.name = :name where s.id = :id")
    .setParameter("name", "B").setParameter("id", id)
    .executeUpdate();
em.refresh(cached);
~~~

Read the last two lines as two separate instructions. \`executeUpdate()\` asks the database to change matching rows and returns the number affected. The variable \`changed\` now holds 1. Reading \`cached.name\` at this moment still gives A. Only the final \`em.refresh(cached)\` pulls B back into that specific Java object.

## Choose what to do with the old reference

Start all three alternatives just after the bulk statement. The database row says B and the variable \`cached\` still points to an object whose name is A.

| Next step | What does the original variable show? | What happened? |
| --- | --- | --- |
| Ask \`em.find(Shelf.class, id)\` again | A | The current context already has the object |
| Call \`em.refresh(cached)\` | B | The same object receives the visible row values |
| Call \`em.clear()\` and look up the shelf into a new variable | A on the old object, B on the new one | The first object is detached |

Changing the database directly is a little like correcting a shared document while someone is editing a downloaded copy. Clearing the context stops managing the old copy. It does not erase the contents of the variable.

There is a second danger. Suppose the managed shelf also has a pending description edit. A refresh can overwrite that edit. Clearing can discard it. Decide which pending writes you mean to keep and synchronize those **before** making the bulk change.

## Which cache answered this lookup?

The first-level cache is the identity management inside one persistence context. A second-level cache is optional and can share entity state across sessions of a factory. A query cache can reuse query results according to provider settings and invalidation rules. A service-level cache such as Spring Cache is a further independent decision.

For a new application, measure repeated reads and update frequency before enabling a shared cache. A slowly changing reference table may be a better candidate than the current availability of a popular book. Clearing a persistence context alone cannot repair an external cache that returns stale data.

> Ek hi ID dobara maangi toh Hibernate ne wahi object de diya. Pehle SQL log mein dekho ki doosri baar SELECT chala bhi tha ya nahi.

## Plan a large import safely

Flush pending changes you mean to keep, execute the bulk operation, then clear or refresh affected state deliberately. Spring Data's \`@Modifying\` can request flush and clear around an update. Bulk operations can bypass normal per-entity callbacks and optimistic version checks. If conflicts matter, include a version condition and advance the version or choose another write path.

For many individual inserts, a periodic flush and clear limits the size of the managed graph. JDBC batching reduces round trips where supported. Transaction chunk size separately determines what is committed on partial failure. Measure each choice independently.

## Why an import uses three different numbers

Imagine importing 10,000 rows. The driver sends groups of 25 compatible statements. The application flushes and clears every 100 entities. The service commits one transaction per 1,000 rows.

The first number is about sending statements efficiently. The second bounds how many entities the context keeps tracking between clears. The third decides how much work succeeds together. A failure at row 2,501 can undo the third transaction, including rows already flushed in it, while the first 2,000 stay committed.

If the business requires the whole file to succeed together, committing every 1,000 breaks that promise. You might still flush and clear periodically within a single transaction, or stage the data separately and publish it once validated. Ask how a failed file should be resumed before choosing the numbers.`,
};
