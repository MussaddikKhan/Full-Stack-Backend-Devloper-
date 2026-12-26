export default {
  lab: "PersistenceTest#queryCount",
  group: "Hibernate internals",
  topic: "jpa",
  id: "fetching",
  name: "Queries & performance",
  title: "Diagnosing a slow catalog page",
  related: ["summary-page"],
  drills: [
    {
      id: "fetching-3",
      section: "Queries & performance",
      title: "Why did a database index barely help a page issuing 76 queries?",
      scenario: true,
      answer:
        "An index can speed up one lookup while leaving 76 network round trips intact. Count requests to the database and measure the total time spent waiting for results before tuning one statement.",
      followUp: "How do I verify a new fetch plan?",
      reply:
        "Keep the same page data. Measure statement count and transferred rows, and assert the same totals and ordering. A single huge join can still move more data than a few small queries.",
    },
    {
      id: "fetching-1",
      section: "Queries & performance",
      title: "What distinguishes a projection from a fetch join?",
      answer:
        "A projection selects the data the result needs. A fetch join initializes a relationship while selecting entities. A projection can avoid materializing those entities altogether.",
      followUp: "Can a projection also be expensive?",
      reply:
        "Yes. A bad join, missing index or huge result still costs work. Inspect its actual SQL.",
    },
    {
      id: "fetching-2",
      section: "Queries & performance",
      scenario: true,
      title: "Why might a local test completely miss N+1 queries?",
      answer:
        "It may use only one author, or leave all seeded entities in the first-level cache. The loop then reuses already available objects.",
      followUp: "How can you expose the problem?",
      reply:
        "Use distinct associations, clear the context before reading, isolate the measured section and check executed statements.",
    },
  ],
  body: `The page shows 25 books with their authors. Locally it feels instant. In production the endpoint issues 26 database queries before returning the same 25 rows. Let’s account for every trip.

## Shrink the page to three books

Assume each book has a different author. We load the books first and leave author details to be fetched when the screen asks for a name. Start with an empty persistence context, the place where the current operation keeps track of loaded entities.

~~~sequence
Book query|1 trip|The first query gives us three books and their author IDs. We still need the author names.
Read names|3 more trips|The first access to each unloaded author can trigger another query. Three different IDs need three separate lookups in this example.
Page total|4 trips|One list query plus three individual queries. On a page of 25 distinct authors the same pattern can produce 26 trips.
~~~

Now make all three books share one author. The first lookup may populate the context and the other two can reuse the same object. That explains why a tiny test database can hide this performance problem. Count actual SQL statements with different author IDs.

## Count trips before optimizing

~~~java
List<Book> books = repository.findAll();
for (Book book : books) {
    System.out.println(book.getAuthor().getName());
}
~~~

Suppose this screen has one lazily associated author per book and all 25 authors are distinct. The first query reads books. The first access to each unloaded author can issue another query. That gives **1 + 25** statements. A repeated author may already be managed, so the exact count depends on the data and provider behavior.

If one round trip costs 4 ms, 26 sequential trips can spend about 104 ms on travel alone. Faster Java loops cannot remove that cost. Confirm it with SQL counts and timings before changing the mapping.

## Choose a fetch plan

For a screen that genuinely needs full entities and their author, a JPQL fetch join can load both together. JPQL uses mapped Java names and relationships.

~~~sql
select b from Book b
left join fetch b.author
where b.published = true
~~~

The left join keeps books with no author. A regular inner join would drop them. An entity graph can express the required associations without putting a fetch join directly into the query. Always inspect the resulting SQL. Eager fetching promises availability but does not promise one query.

For a read-only view containing just ID, title and author name, select those values into a small projection instead. That saves column transfer and avoids constructing a large managed graph. Convert to the response inside the service boundary rather than discovering an unloaded association during JSON serialization.

## The pagination trap

Now each book has several authors. Joining three authors to one book produces three SQL rows. A row limit of ten no longer means ten distinct books. Joining both authors and copies can multiply rows again. Hibernate may even page in memory for certain collection fetch queries.

1. Select a deterministic page of parent IDs ordered by title and ID.
2. Fetch the authors for the selected IDs in one bounded query.
3. Restore the parent ordering and assemble response objects by ID.

With two or three purposeful queries the page can outperform a huge single join. The real objective is bounded work with correct results.

> Sirf query count mat gino. Kitni rows transfer hui aur kitna data repeat hua, woh bhi dekho.

## Check that the faster screen still tells the truth

The first version of our model has one author per book. Add three books with different authors and inspect a fresh load. If the first query returns books and the loop looks up each author separately, you will see four statements. Increase to 25 distinct authors. The same pattern now produces 26.

For a fetch join, verify both the number of queries and the returned book IDs. Include a book with no author if the relationship allows it. An inner join may look faster simply because it dropped that book. Clear the persistence context before measuring so yesterday’s loaded authors cannot hide lookups.

Now test the later version with multiple authors. Give the first book three authors and request a page of two books. A raw limit of two joined rows could return just two of the first book’s authors. The correct result has two distinct books **and all the requested authors**. Select the book IDs first, load their authors and reconstruct the original order. This test catches both missing books and incomplete children.`,
};
