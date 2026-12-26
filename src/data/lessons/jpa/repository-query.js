export default {
  id: "repository-query",
  topic: "jpa",
  group: "Spring Data JPA",
  name: "Repositories, JPQL & Criteria",
  title: "Which query should power a search box?",
  lab: "PersistenceTest#criteriaProjection",
  drills: [
    {
      id: "repository-query-1",
      section: "Repositories, JPQL & Criteria",
      title: "Does a projection participate in entity dirty checking?",
      answer:
        "A scalar String or a DTO containing only values is not a managed entity. Changing a DTO alone does not update its source row.",
      followUp: "Can a projection contain a managed entity?",
      reply:
        "Yes. Selecting an entity within a larger result can still return a managed instance.",
    },
    {
      id: "repository-query-2",
      section: "Repositories, JPQL & Criteria",
      title:
        "Why did renaming a Java field break a JPQL query while SQL still worked?",
      answer:
        "JPQL traverses the mapped Java model. The physical column can remain unchanged while the attribute name changes.",
      followUp: "How can I catch this early?",
      reply:
        "Test repository startup and execute representative queries, including dynamic branches.",
      scenario: true,
    },
    {
      id: "repository-query-3",
      section: "Repositories, JPQL & Criteria",
      title: "When is native SQL worth using?",
      answer:
        "It can express database-specific features or a query shape that is awkward in JPQL. Measure the benefit and document the portability cost.",
      followUp: "How do I test it?",
      reply:
        "Run against the intended database family with realistic indexes and data.",
    },
  ],
  related: ["finder", "derived", "jpql", "search"],
  check: [
    "Why does the query use createQuery(String.class) even though its root is Shelf?",
    2,
    ["The table contains only text", "It also has an ID and version."],
    ["The query returns a SQL string", "Execution produces values."],
    ["It selects the name attribute", "Each result is a String."],
  ],
  body: `A librarian wants a search box. On Monday she asks for the shelf named B. On Tuesday she adds “only in North branch”. On Wednesday she wants to leave either box blank. The answer that seemed obvious on Monday starts losing rows.

## Decide what a blank search means

Here is a slightly larger version of the shelf data. The branch column is an addition for this example.

| ID | Shelf name | Branch |
| --- | --- | --- |
| 1 | A | North |
| 2 | B | North |
| 3 | B | South |
| 4 | C | Unassigned |

With only B typed, we expect rows 2 and 3. With only North selected, we expect 1 and 2. With both filled in, only row 2 qualifies. With both blank, this particular screen should show all four.

There is a design surprise even before we write the query. If the result is a dropdown for **choosing a shelf**, two identical B entries are hard to use. Show the branch beside the name and use the ID behind the selection. If the result is just a list of **possible names**, the two Bs might need to collapse into one. Ask which screen you are building.

For the first example below we deliberately request the names alone. We will then build the condition in smaller pieces.

## Pick the data shape before the API

The page displays a list of shelf names. Loading each entire entity and walking every book creates work the page never uses. A **projection** selects the values required for this result.

~~~java
List<String> names = em.createQuery(
    "select s.name from Shelf s where s.name = :name", String.class)
    .setParameter("name", "B")
    .getResultList();
~~~

JPQL refers to the entity name Shelf and the Java attribute name. The physical table in this lab is \`shelves\`. A native SQL statement uses the table and column names instead. Bind data values as parameters. If callers choose a sort field, map the choice to allowed attributes explicitly.

## Build the same query a piece at a time

~~~sequence
Result|String|createQuery(String.class) describes the type of each projected result.
Source|Shelf|from(Shelf.class) supplies a root from which attribute paths can be built.
Predicate|name = B|The criteria builder creates a condition. Execution happens when the finished query is run.
~~~

~~~java
var builder = em.getCriteriaBuilder();
var query = builder.createQuery(String.class);
var shelf = query.from(Shelf.class);
query.select(shelf.get("name"))
     .where(builder.equal(shelf.get("name"), "B"));
~~~

Add conditions to a list only when a filter is present. Combine them once using \`builder.and(...)\`. Calling \`where(...)\` repeatedly can replace the earlier restriction. The string \`"name"\` can still contain a typo. Generated metamodel attributes can give stronger compiler checks.

## Why the last filter can cancel the first

Suppose you first call \`query.where(nameIsB)\` and later call \`query.where(branchIsNorth)\`. You intended “B and North”. With Criteria the later restriction replaces the earlier one. On our four rows you will unexpectedly see A too. A was never named B, but it belongs to North.

Build a list of conditions. If the name box has text, add a name condition. If there is a branch selection, add a branch condition. Pass their conjunction once. If there are no conditions, leave the query unrestricted. When you finish, \`em.createQuery(query).getResultList()\` runs the query and obtains the rows.

Do not turn an empty branch box into “branch equals null”. In SQL a comparison with null using an ordinary equals sign does not become true. \`IS NULL\` explicitly selects the unassigned shelf, which is yet another requirement. An absent filter should simply impose no restriction.

## Where Spring Data fits

A Spring Data repository can derive a straightforward query from a method name such as \`findByBorrower(String borrower)\` on Loan. For a fixed custom query, \`@Query\` keeps JPQL close to the method. For many combinations, Criteria or a Spring Data Specification lets you reuse conditions. Spring Data builds the repository implementation, and Hibernate ultimately translates the persistence operations into database work.

> Pehle decide karo page ko kaunse columns chahiye. Uske baad decide karo query kaise likhni hai. Sirf do names ke liye saari books load karna zaroori nahi hai.

## Debug results disappearing with optional inputs

When a query returns too few rows, write down which IDs should survive each condition. With B we start from 2 and 3. Adding North should remove 3. If row 2 disappears too, check the value bound for the branch, whether extra restrictions were added and whether a join removed rows. This small exercise gives you evidence before you try a different query style.

A second page of results needs predictable order. Sorting by name alone leaves our two Bs tied. Add the unique ID as a final tie-breaker so the order is unambiguous for the same data.`,
};
