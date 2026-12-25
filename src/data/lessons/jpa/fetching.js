export default {
  topic: "jpa",
  id: "fetching",
  name: "Queries & performance",
  title: "Diagnosing a slow catalog page",
  related: [
    "fetch",
    "nplus",
    "lazy",
    "jpql",
    "search",
    "pages",
    "graph",
    "catalog-api",
  ],
  drills: [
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

## Build a revealing test

Seed one book with zero authors, another with three and several books sharing one author. Clear the persistence context before measuring. Assert the result size, order and SQL count. Then increase the page size. If statement count grows linearly again, investigate a relationship still being traversed.`,
};
