export default {
  topic: "sql",
  id: "joins",
  name: "Joins & grouping",
  title: "Why a join changes your counts",
  related: [
    "left",
    "leftfilter",
    "having",
    "exists",
    "duplicates",
    "fanout",
    "union",
    "selfjoin",
  ],
  drills: [
    {
      id: "joins-1",
      section: "Joins & grouping",
      title: "When should I use an inner join instead of a left join?",
      answer:
        "Use an inner join when a matching row is required for the result to make sense. For example, list only students who have at least one loan.",
      followUp: "Will each student appear exactly once?",
      reply:
        "No. Multiple loans give multiple matches. For one row per student consider EXISTS or grouping.",
    },
    {
      id: "joins-2",
      section: "Joins & grouping",
      scenario: true,
      title: "Where should a condition on an aggregate go?",
      answer:
        "Use HAVING to filter completed groups, such as customers whose total exceeds a limit. Use WHERE for input rows like paid orders.",
      followUp: "Does grouping guarantee sorted results?",
      reply: "No. Specify ORDER BY whenever order matters.",
    },
  ],
  body: `The principal asks for the number of loans for every student, including students who have never borrowed anything. Before typing SQL, say which rows must survive. The answer is every student. That sentence chooses the left side of the join.

## Work with four small rows

The downloadable dataset has students 1 and 2. There are two loans, both for student 1. An inner join produces two matched rows. A left join also preserves student 2 and supplies NULL for columns from the missing loan.

| Student ID | Loan ID |
| --- | --- |
| 1 | 1 |
| 1 | 2 |
| 2 | NULL |

~~~sql
SELECT s.id, COUNT(l.id) AS loans
FROM students s
LEFT JOIN loans l ON l.student_id = s.id
GROUP BY s.id
ORDER BY s.id;
~~~

Group 1 has two non-null loan IDs. Group 2 has none. The answer is (1, 2) and (2, 0). COUNT(*) would count the placeholder row and incorrectly show one loan for student 2.

## Put a filter where it belongs

Switch to customers and orders. We want every customer, counting only paid orders.

~~~sql
SELECT c.id, COUNT(o.id) AS paid
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id AND o.status = 'PAID'
GROUP BY c.id;
~~~

The ON clause decides which orders can match. Customer 8 has only a pending order, so they survive with zero paid matches. If we move the condition to WHERE, unmatched rows fail the test. Customer 8 disappears. Adding “or the order ID is null” still fails for a customer who matched an unpaid order before filtering.

## Understand the logical order

Think of FROM and JOIN making rows, WHERE removing individual rows, GROUP BY making groups, HAVING removing groups, SELECT computing the requested fields and ORDER BY sorting the final rows. The optimizer can choose a different physical execution plan while preserving those semantics.

To keep only customers with three or more paid orders, add \`HAVING COUNT(o.id) >= 3\`. The count is available only after grouping.

## Spot accidental multiplication

An order has two payments of 100 and three lines. Joining both child tables directly gives six rows. Summing the repeated payments produces 600. SUM(DISTINCT amount) produces 100 because both real payments happen to have the same value. The correct answer is 200.

Group each child by order ID first, then join summaries with one row per order. If you only need to know whether a match exists, use EXISTS to avoid creating a row for every matching child.

> Galat total ka reason aksar SUM nahi hota. Pehle join ke baad wali rows paper pe likho.

Try predicting the row count before each join. This habit catches a large class of reporting bugs before you ever inspect a query plan.`,
};
