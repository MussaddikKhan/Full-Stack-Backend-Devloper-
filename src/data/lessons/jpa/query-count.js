export default {
  id: "query-count",
  topic: "jpa",
  group: "Hibernate internals",
  name: "N+1, fetch joins & graphs",
  title: "How did a page with three shelves send four SQL statements?",
  lab: "PersistenceTest#queryCount",
  drills: [
    {
      id: "query-count-1",
      section: "N+1, fetch joins & graphs",
      title:
        "Why did the change from one shelf to three expose a performance problem?",
      answer:
        "A one-parent test hides the growth pattern. Each new unloaded collection can require another round trip.",
      followUp: "Which regression test is stronger?",
      reply:
        "Seed several parents, clear the context, exercise the same use case and check both the result and an agreed statement budget.",
      scenario: true,
    },
    {
      id: "query-count-2",
      section: "N+1, fetch joins & graphs",
      title: "What does unwrap(SessionFactory.class) do?",
      answer:
        "It asks the JPA factory for a provider-specific Hibernate interface. The test uses it to access statistics.",
      followUp: "Should every repository depend on SessionFactory?",
      reply:
        "No. Keep provider-specific diagnostics where they are needed and use standard APIs for ordinary operations.",
    },
    {
      id: "query-count-3",
      section: "N+1, fetch joins & graphs",
      title: "Should I add a fetch join for a screen showing only counts?",
      answer:
        "A grouped count projection may move much less data. Loading every book just to count it can be expensive.",
      followUp: "How would you include shelves with zero books?",
      reply:
        "Use a left join and count a non-null child identifier so empty parents contribute zero.",
    },
  ],
  related: ["nplus", "graph"],
  check: [
    "With three unloaded shelf collections, batch fetching off and every collection visited, what does the first lab query plan use?",
    2,
    ["One SELECT", "The first query retrieves only parents."],
    ["Three SELECTs", "That omits the parent query."],
    ["Four SELECTs", "One parent query plus three collection loads."],
  ],
  body: `The screen has three rows. The Java code has one repository call. The query log has four SELECTs. Before suggesting a cache, draw a line for every first access to a collection.

## Follow the loop, including what Java hides

~~~java
var shelves = em.createQuery("select s from Shelf s", Shelf.class)
    .getResultList();
int total = shelves.stream().mapToInt(s -> s.books.size()).sum();
~~~

The first statement returns three parents. Each collection starts unloaded. In this fixture, visiting shelf A loads its books, then B does the same and finally C. The count follows the number of separate unloaded collections we touch. Ten books on one shelf do not imply ten more collection queries.

~~~sequence
Parent query|1 statement|Load A, B and C. This result answers which shelves exist.
Visit books|+3 statements|Each first access asks for books belonging to one different shelf. We now have four statements.
Fetch join|1 statement|Request the relationship in the original query. Walking the same collections needs no extra selects in this fixture.
~~~

## Change the fetch plan without changing the answer

~~~java
var shelves = em.createQuery(
    "select s from Shelf s left join fetch s.books", Shelf.class)
    .getResultList();
~~~

The left join preserves empty shelves. A regular join may filter rows without initializing a relationship. \`join fetch\` tells the provider to populate it. Hibernate 6 removes duplicate root entities caused by a fetch join in the returned entity list. The database still sends the joined rows.

## Make the measurement honest

The test seeds three shelves with one book each, flushes and clears the context. It unwraps a Hibernate SessionFactory and resets its statistics. We assert both the total number of books and the prepared statement count. We clear the context again before the second run. Otherwise previously initialized collections could hide the problem.

> Query kam karne se pehle dono versions ka result compare karo. Agar empty shelves hi gayab ho gayi toh faster query ne problem change kar di.

A SessionFactory statistic spans its sessions. Run this measurement in an isolated test. Enabling statistics on a busy shared server and subtracting global counters can include other requests.

## Pick a different tool for a different page

An entity graph describes attributes needed for one operation while leaving the base mapping reusable. A fetch graph treats unspecified attributes as lazy for that plan, though a provider may fetch extra state. A load graph keeps mapping defaults for omitted attributes. Neither guarantees a particular statement count.

Hibernate's \`@BatchSize\` or a default batch fetch size can group several pending loads using a set of IDs. This can be useful when only some associations are used. Fetching two large collections at once may multiply rows or fail for multiple bag mappings. Measure rows transferred and response time as well as SQL count.`,
};
