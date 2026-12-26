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
    "Why does the test use createQuery(String.class) even though its root is Shelf?",
    2,
    ["The table contains only text", "It also has an ID and version."],
    ["The query returns a SQL string", "Execution produces values."],
    ["It selects the name attribute", "Each result is a String."],
  ],
  body: `A library search starts as “show me shelf B”. Then the product owner adds optional branch, language and availability filters. An interview answer should explain how the query changes as requirements grow. Start with the smallest result the page needs.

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

## Where Spring Data fits

A Spring Data repository can derive a straightforward query from a method name such as \`findByBorrower(String borrower)\` on Loan. For a fixed custom query, \`@Query\` keeps JPQL close to the method. For many combinations, Criteria or a Spring Data Specification lets you reuse conditions. Spring Data builds the repository implementation, and Hibernate ultimately translates the persistence operations into database work.

> Pehle decide karo page ko kaunse columns chahiye. Uske baad decide karo query kaise likhni hai. Sirf do names ke liye saari books load karna zaroori nahi hai.

## Debug results disappearing with optional inputs

Create A and B. The test selects only B. Now add an optional condition with no supplied value. Does missing mean match everything, match rows whose column is null, or reject the request? Those are three contracts. Test the chosen rule separately. Use generated SQL and the database plan to investigate cost when the filter is present and absent.`,
};
