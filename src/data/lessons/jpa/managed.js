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
        "No. A managed source is already associated with its context. In our shelf example the source was detached before the merge.",
      followUp: "How can I test the difference?",
      reply:
        "Check em.contains(original) before and after em.clear(). Flush pending edits first, then load the row again.",
    },
  ],
  related: ["lifecycle", "merge"],
  check: [
    "After merging B, we change only the detached original to C. Which name is stored at commit?",
    2,
    ["A", "The merge copied a new name."],
    ["C", "That edit touched the detached original."],
    ["B", "The managed copy held B."],
  ],
  body: `A shelf starts with the name A. A librarian changes it to B, saves it and then corrects it to C before the transaction finishes. The database ends up with B. No exception, no competing writer. How can Java see C and Hibernate write B?

## Give the two objects different names

Imagine two pieces of paper carrying shelf number 12. You keep one at home. The librarian keeps the official one at the desk. You bring in your sheet and the librarian copies “B” from it. You then walk away and change **your** sheet to C. What would make the desk's copy change too?

The ID connects both pieces of paper to the same shelf. It gives neither piece a live connection to the other. In this story the home copy is a **detached** Java object. The desk copy is **managed**, meaning the current persistence context tracks it.

That is the surprise in the name \`merge()\`. You might expect the method to reconnect your old object to the context. For a detached input it transfers state into a managed object and returns that object. Your old reference stays detached.

## Give each state a precise meaning

A new Shelf is an ordinary object. When a persistence context manages it, the provider can detect changes to its persistent fields. After \`clear()\` or detachment, the Java object still exists but the old context no longer tracks it. A removed entity is scheduled for deletion. A non-null ID alone cannot tell you which state an object is in.

~~~sequence
Detached|original = A|We store shelf A and clear the context. The original object remains accessible.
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

Use \`em.contains(original)\` to ask whether the current context manages the instance. With our detached input the answer is false. Asking about \`managed\` returns true. Calling \`em.find(Shelf.class, id)\` in that same context gives you the managed object again.

## Trace the very last assignment

~~~java
original.name = "B";
Shelf managed = em.merge(original);
original.name = "C";
~~~

Assume the original object was detached, the transaction stays open and no other changes interfere.

| Moment | Detached object | Managed object | Name ready to be written |
| --- | --- | --- | --- |
| Right before merge | B | None loaded here yet | No pending edit here |
| Right after merge | B | B | B |
| After the last assignment | C | B | B |

Now change the last line to \`managed.name = "C"\`. The managed column becomes C and a successful flush and commit can store C. Only one variable name changed. It decided which object received the edit.

What if the caller supplies an object that the context already manages? Then there is no detached copy to bring back. For that entity \`merge()\` returns the managed instance itself. Avoid memorizing “merge always creates two new objects”. Even for detached data, a suitable managed target might already exist.

## When should I call persist() or merge()?

For a brand-new entity, \`persist()\` makes that instance managed and returns void. For a managed entity, assigning a new value inside a write transaction is normally enough. For detached state, merging may require reading the existing row. A SQL SELECT before an update is not automatically a bug.

> ID same hai toh dono objects ek hi row ko represent kar sakte hain. Lekin abhi kaunsa object track ho raha hai, ye persistence context se pata chalega.

## Avoid overwriting unrelated fields

Suppose a PATCH request includes only a new shelf name. Building a half-empty entity and merging it can copy nulls into fields the user never intended to touch. Load the authorized current row, validate the allowed change and assign that field. Include a version check if an old screen could overwrite a more recent edit. If the client sends only a name, the service should update only the name. A missing description and a request to delete a description are different instructions.

## Where Spring Data can hide the decision

You may see \`shelves.save(original)\` in a project with no visible call to \`merge()\`. For an entity considered existing, the standard Spring Data JPA implementation can delegate to merge. That is why keeping the return value matters. For later edits to be tracked automatically, that returned object must still be managed in the current unit of work. Once its context closes, it too can become detached.`,
};
