export default {
  id: "orphans",
  topic: "jpa",
  group: "JPA associations",
  name: "Cascade & orphan removal",
  title: "When should removing a book from a list delete a row?",
  lab: "PersistenceTest#orphanRemoval",
  drills: [
    {
      id: "orphans-1",
      section: "Cascade & orphan removal",
      title: "Why update both sides when only one writes the foreign key?",
      answer:
        "The owning side controls the database link. Both in-memory references still matter to business logic executed before a reload.",
      followUp: "Where should that code live?",
      reply:
        "Use domain helpers that add or remove the child and update the opposite side together.",
    },
    {
      id: "orphans-2",
      section: "Cascade & orphan removal",
      title:
        "What happens if the child must belong to a shelf but we disable orphan removal?",
      answer:
        "Clearing its required foreign key can violate a constraint. Decide whether to move it to a valid parent or delete it explicitly.",
      followUp: "Is orphan removal suitable for frequent moves?",
      reply:
        "Prefer explicit reassignment for independently meaningful children. Private ownership semantics make reparenting a poor fit.",
      scenario: true,
    },
    {
      id: "orphans-3",
      section: "Cascade & orphan removal",
      title: "Does cascade persist mean the collection loads eagerly?",
      answer:
        "No. Cascading controls operations on related objects. Fetch strategy controls when the related data is loaded.",
      followUp: "Can I combine lazy loading and cascade persist?",
      reply:
        "Yes. The lab saves the new graph and later loads the collection on demand.",
    },
  ],
  related: ["cascade"],
  check: [
    "The parent stays managed while its only private child is removed. Which rule explains the child DELETE?",
    1,
    ["Cascade PERSIST", "That affects creation."],
    ["orphanRemoval", "The child lost its private owner."],
    ["FetchType.LAZY", "That changes loading behavior."],
  ],
  body: `A shelf contains a list of volumes. Removing one element might mean “discard this private catalog entry” or “move this physical book elsewhere”. Those are different business actions. Decide which one you mean before using a deletion rule.

## What should be left tomorrow morning?

Imagine the same button, **Remove**, on three screens. Before deciding how to map it, describe what a librarian should find the next day.

| Screen | What should disappear? | What must survive? |
| --- | --- | --- |
| Draft reading list | One membership | The book and other people's lists |
| Physical shelf transfer | The old shelf assignment | The copy, its barcode and its history |
| Private draft catalog | An unwanted draft entry | The catalog and the remaining drafts |

All three screens may call \`list.remove(item)\`. That Java method only tells us that the list changed. Whether a database row should be deleted depends on what that item represents.

We will use the third meaning in this chapter. A Volume here is a private draft entry. In the previous chapter a BookCopy was a real item with a history. Applying the same delete rule to both would be a costly mistake.

## Identify the owner of the foreign key

In this exercise a Volume is a private entry belonging to one Shelf. The volumes table stores the shelf reference. The \`Volume.shelf\` field is the owning side. The Shelf collection describes the reverse direction.

~~~java
@OneToMany(mappedBy = "shelf", cascade = CascadeType.PERSIST,
           orphanRemoval = true)
List<Volume> books = new ArrayList<>();

// On Volume
@ManyToOne(fetch = FetchType.LAZY, optional = false)
Shelf shelf;
~~~

\`mappedBy\` names a Java field on the other entity. It is not a database column name. Our add helper sets the child's shelf and adds the child to the collection. Both paths through the Java graph now agree.

## Trace two independent decisions

~~~sequence
Add|Two references|The helper assigns book.shelf and appends the book to shelf.books. Both point to the same relationship.
Persist|Two rows|Persisting the parent cascades PERSIST to its new child. The child row stores the foreign key.
Remove|Parent stays|The test removes the child from the managed collection and clears its back-reference. Orphan removal schedules the private child for deletion.
~~~

## Why cascading is a separate rule

A cascade tells the provider which parent operation should also apply to a related object. PERSIST handles creation. MERGE handles copying state. REMOVE propagates a parent deletion. \`orphanRemoval\` covers a private child that loses its parent relationship even while the parent stays alive. \`CascadeType.ALL\` also includes operations such as REFRESH and DETACH. Select the actual ownership rule before using it.

> Shelf ke bina agar volume ka apna business meaning bachta hai, toh list se nikalte hi uski row delete karna galat ho sakta hai.

## Work through one parent and two children

Shelf 5 owns draft entries 31 and 32. We load the managed shelf, remove 31 from its collection and keep the reverse reference consistent. The shelf remains. Entry 32 remains. With orphan removal enabled for these private entries, entry 31 is scheduled for deletion at flush.

Suppose instead we set only \`cascade = CascadeType.REMOVE\`. We did not delete Shelf 5. There is no parent remove operation to pass down. Unlinking the child alone therefore has no such deletion guarantee. With a required foreign key, trying to leave a row pointing to no shelf might also violate a database constraint.

Now delete Shelf 5 itself. For an eligible private one-to-many relationship, orphan removal also propagates removal when the managed parent is removed. The two options overlap on parent deletion. **Removing just one child while keeping the parent** is the example that separates them.

Do not use this private-child mapping as a shortcut for moving a permanent book from shelf 5 to shelf 6. Model its shelf as an assignment and update the owning reference. The book still has a reason to exist after the move.

## Verify the delete with fresh reads

The test calls \`flush()\` and \`clear()\` after unlinking. It asks for the removed child and expects null, then asks for the parent and expects it to exist. Checking only the collection size would prove very little about the database.

For a shared book linked to several reading lists, model the membership separately. Delete one membership when a user removes a title. Propagating removal from one list to the shared book can destroy another user's data.`,
};
