export default {
  id: "managed",
  topic: "jpa",
  group: "JPA fundamentals",
  name: "Entity states & merge",
  title: "Which object will Hibernate keep watching after merge()?",
  lab: "PersistenceTest#identityAndMerge",
  drills: [
    {
      id: "managed-1",
      section: "Entity states & merge",
      title: "Which state does an entity have immediately after clear()?",
      answer:
        "Previously managed instances become detached. The Java references are still usable for data already available, but edits no longer participate in dirty checking.",
      followUp: "Does clear() write pending edits first?",
      reply:
        "No. Explicitly flush changes you need before clearing the context.",
    },
    {
      id: "managed-2",
      section: "Entity states & merge",
      title: "Why did my changes after repository.save() disappear?",
      answer:
        "If shelves.save(original) called em.merge(original) for a detached shelf, you may have edited the old object. Try editing the returned shelf inside the transaction. Also check whether the transaction ended before those edits.",
      followUp: "What is a safer editing pattern?",
      reply:
        "Load the entity inside a transactional service, change its permitted fields there and return a response DTO.",
      scenario: true,
    },
    {
      id: "managed-3",
      section: "Entity states & merge",
      title: "Does merging a managed object always create a new instance?",
      answer:
        "No. A managed source is already associated with its context. The lab deliberately detaches the source first.",
      followUp: "How can I test the difference?",
      reply:
        "Check em.contains(original) before and after em.clear(). Flush pending edits first, then load the row again.",
    },
  ],
  related: ["lifecycle", "merge"],
  check: [
    "Which name is read after the lab flushes and clears the second time?",
    2,
    ["A", "The merge copied a new name."],
    ["C", "That edit touched the detached original."],
    ["B", "The managed copy held B."],
  ],
  body: `A shelf starts with the name A. You load it, close the editing session, rename it B, call \`merge()\` and then change the original object to C. The database contains B. Was the last edit lost? Follow the two Java references separately.

## Give each state a precise meaning

A new Shelf is an ordinary object. When a persistence context manages it, the provider can detect changes to its persistent fields. After \`clear()\` or detachment, the Java object still exists but the old context no longer tracks it. A removed entity is scheduled for deletion. A non-null ID alone cannot tell you which state an object is in.

~~~sequence
Detached|original = A|The lab persists the shelf, flushes the insert and clears the context. The original object remains accessible.
Copy state|managed = B|Set original.name to B. merge() copies that state into a managed instance and returns it.
Edit again|original = C|The independent detached object changes to C. The managed copy still holds B when the provider flushes.
~~~

## Read the return value

~~~unpack
Shelf managed = em.merge(original);
Shelf managed|Returned reference|Use this reference for subsequent edits in the current persistence context.
em.merge|EntityManager method|Copy persistent state into a managed instance. A target may already exist in this context.
original|Input|Here the source was detached. This call does not turn that object into the managed copy.
~~~

Use \`em.contains(original)\` to ask whether the current context manages the instance. The test checks \`assertNotSame(original, managed)\` and then compares the returned reference with \`em.find(Shelf.class, id)\`. The same managed identity is reused in that context.

## When should I call persist() or merge()?

For a brand-new entity, \`persist()\` makes that instance managed and returns void. For a managed entity, assigning a new value inside a write transaction is normally enough. For detached state, merging may require reading the existing row. A SQL SELECT before an update is not automatically a bug.

> ID same hai toh dono objects ek hi row ko represent kar sakte hain. Lekin abhi kaunsa object track ho raha hai, ye persistence context se pata chalega.

## Avoid overwriting unrelated fields

Suppose a PATCH request includes only a new shelf name. Building a half-empty entity and merging it can copy nulls into fields the user never intended to touch. Load the authorized current row, validate the allowed change and assign that field. Include a version check if an old screen could overwrite a more recent edit. Change the final assignment in the test to \`managed.name = "C"\` and predict the new result.`,
};
