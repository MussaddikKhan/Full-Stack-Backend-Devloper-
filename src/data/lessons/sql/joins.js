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

## Where did the student with zero loans go?

Start with two lists. The student list has IDs 1 and 2. The loan list has loan 1 and loan 2, both belonging to student 1. Write the student on the left and a matching loan on the right. Leave space for anyone with no match.

~~~sequence
Student 1|Two matches|Write (1, loan 1) and (1, loan 2). The same student appears twice because the rows describe two matches.
Student 2|One blank|A LEFT JOIN keeps (2, NULL). SQL uses NULL for the missing columns on the loan side. An INNER JOIN would omit this student.
Count loans|1 → 2, 2 → 0|COUNT(loan.id) skips the missing ID. COUNT(*) counts the row itself and incorrectly reports one loan for student 2.
~~~

When debugging a report, remove the counting step for a moment. Inspect those three rows first. If somebody is already missing there, changing the count function cannot bring them back.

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

## How two payments become six rows

Order 1 has two payments of 100 each and three order lines. Joining payments and lines by order ID gives each payment a match with **each** line. Write down the combinations before choosing an aggregate.

| Payment | Lines matched | Contribution to a naive sum |
| --- | --- | --- |
| First 100 | A, B, C | 300 |
| Second 100 | A, B, C | 300 |

The joined sum is 600. \`SUM(DISTINCT amount)\` would give 100 because both legitimate payments have the same amount. The correct total is 200. First calculate one result per order on each side.

~~~sql
WITH paid AS (
  SELECT order_id, SUM(amount) AS total
  FROM payments GROUP BY order_id
), items AS (
  SELECT order_id, COUNT(*) AS qty
  FROM lines GROUP BY order_id
)
SELECT paid.order_id, paid.total, items.qty
FROM paid JOIN items USING (order_id);
~~~

On the practice data this produces one row, order 1 with total 200 and quantity 3. If the business also needs unpaid orders, start from orders and left join these summaries. When you only need to know whether an order has any payment, \`EXISTS\` can answer that without multiplying rows.`,
};
