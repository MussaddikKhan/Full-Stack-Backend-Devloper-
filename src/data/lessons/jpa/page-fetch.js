export default {
  id: "page-fetch",
  topic: "jpa",
  group: "Hibernate internals",
  name: "Pagination with collections",
  title: "Why does a page of two shelves return an incomplete catalog?",
  lab: "PersistenceTest#pageThenFetch",
  drills: [
    {
      id: "page-fetch-1",
      section: "Pagination with collections",
      title: "Does adding DISTINCT make collection pagination safe?",
      answer:
        "Distinct root objects do not remove every SQL row carrying different child values. A row limit still has the wrong unit.",
      followUp:
        "How do I prevent accidental in-memory pagination with Hibernate?",
      reply:
        "Enable the Hibernate fail_on_pagination_over_collection_fetch setting under hibernate.query in tests and exercise representative pages.",
    },
    {
      id: "page-fetch-2",
      section: "Pagination with collections",
      title: "Why did a page shuffle after changing the second query to IN?",
      answer:
        "The database was free to return IDs in a different order. The first query's order does not automatically carry over.",
      followUp: "What if the original ordering uses a complex relevance score?",
      reply:
        "Keep the ordered IDs and assemble the final list in that order after loading details.",
      scenario: true,
    },
    {
      id: "page-fetch-3",
      section: "Pagination with collections",
      title: "When should I choose Slice instead of Page in Spring Data?",
      answer:
        "Slice tells the client whether there is more data without requiring a total count. Page offers totals that can need an additional count query.",
      followUp: "What should a custom count query count?",
      reply:
        "Count the matching parent entities, accounting for duplicates introduced by joins.",
    },
  ],
  related: ["pages", "catalog-api"],
  check: [
    "Shelf A has four books and B has one. How many joined rows can represent the first two complete shelves?",
    1,
    ["Two", "That may include only the first two books on A."],
    ["Five", "Four children of A plus one of B."],
    ["One", "One root query is possible but this is asking about joined rows."],
  ],
  body: `The product promise is two shelves per page, including all books on each shelf. Shelf A has four books. B and C have one each. The first two joined rows could both belong to A. A row limit and a shelf limit now mean different things.

## Write out the first rows

| Shelf | Book | Row |
| --- | --- | --- |
| A | A1 | 1 |
| A | A2 | 2 |
| A | A3 | 3 |
| A | A4 | 4 |
| B | B1 | 5 |

A raw SQL limit of two can truncate the first parent's children. Hibernate may instead fetch all matching joined rows and paginate in memory when a collection fetch join is combined with pagination. Correct-looking pages can therefore cause a severe memory problem. Check the warning and the generated SQL.

## Page the roots first

~~~sequence
First query|A, B|Order by name and ID. Select two parent IDs without joining the collection.
Second query|Five rows|Load every book for those two IDs with a left fetch join. Apply no two-row limit to this query.
Return|Two shelves|Group the resulting data by parent identity, preserving the order from the first query.
~~~

~~~java
var ids = em.createQuery(
    "select s.id from Shelf s order by s.name, s.id", Long.class)
    .setMaxResults(2).getResultList();
~~~

The ID resolves ties between equal names. A second query uses \`where s.id in :ids\` and fetches the collection. An IN clause does not promise the input list order. Repeat the same stable sort or reconstruct the order from the first ID list. Return an empty page immediately if there are no IDs.

## Read the lab as a starting point

The runnable test starts with one book per shelf, so A and B are easy to inspect. Change the seed helper in a local copy to add three more volumes when the name is A. Run just \`pageThenFetch\`. Add an assertion that A contains four volumes. The number of shelves must stay two.

> Page size ka matlab pehle fix karo. Do shelves chahiye toh pehle do shelf IDs nikaalo. Unki books kitni hain, usse page size change nahi hona chahiye.

## Deal with a catalog changing under you

Between the two statements, another transaction might rename or delete a shelf. Decide whether this page can tolerate that change or needs a consistent read snapshot. For large offsets, keyset pagination can continue from the last seen name and ID using a matching index. Recheck search conditions and permissions on every page. If a single collection can grow without bound, give it its own paginated endpoint.`,
};
