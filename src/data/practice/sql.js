export default [
  {
    id: "dates",
    section: "Advanced reports",
    scenario: true,
    title: "Show daily sales including days with no orders.",
    answer:
      "Create a calendar with generate_series in PostgreSQL. Join orders onto that calendar and group by day. Use COALESCE to display zero for a missing day. Here ordered_on is a DATE.",
    followUp: "Why is the time zone important?",
    reply:
      "A timestamp near midnight can belong to a different business day. Convert it into the reporting zone before grouping.",
    code: "WITH days AS (\n SELECT date '2026-01-01' + i AS day\n FROM generate_series(0, 6) AS g(i)\n)\nSELECT d.day, COALESCE(SUM(o.amount),0) AS sales\nFROM days d LEFT JOIN orders o ON o.ordered_on = d.day\nGROUP BY d.day ORDER BY d.day;",
  },
  {
    id: "lag",
    section: "Advanced reports",
    scenario: true,
    title: "How do you compare each day’s sales with the previous day?",
    answer:
      "Use LAG on a daily summary sorted by date. Subtract the preceding value. The first row has no predecessor and therefore yields NULL unless a default is specified.",
    followUp: "Does LAG always mean yesterday?",
    reply:
      "It means the previous row. Build a complete calendar first when dates can be missing. Partition by store for separate trends.",
    code: "SELECT day, sales,\n sales - LAG(sales) OVER (ORDER BY day) AS delta\nFROM daily_sales ORDER BY day;",
  },
  {
    id: "partialindex",
    section: "Advanced reports",
    scenario: true,
    title:
      "Only 1% of orders remain pending. How can you speed up that dashboard?",
    answer:
      "In PostgreSQL a partial index can keep just pending rows in the desired order. This may be smaller than an index covering every old order. Verify with a representative execution plan.",
    followUp: "Why might the planner ignore it?",
    reply:
      "The planner needs to establish that the query condition implies the index predicate. A generic parameterized plan may lack that information.",
    code: "CREATE INDEX pending_orders_idx\nON orders (created_at, id)\nWHERE status = 'PENDING';",
  },
  {
    id: "jobs",
    section: "Advanced reports",
    scenario: true,
    title:
      "Two database workers pick the same pending job. How do you prevent that?",
    answer:
      "In PostgreSQL I would claim rows in a short transaction using FOR UPDATE SKIP LOCKED. Mark them running with an expiring lease before commit. Do the slow processing outside the lock.",
    followUp: "What is the trade-off?",
    reply:
      "A locked older job can be skipped, so ordering is approximate. Recover abandoned leases and ensure repeated work is safe.",
    code: "WITH picked AS (\n SELECT id FROM jobs WHERE status = 'READY'\n ORDER BY id LIMIT 5 FOR UPDATE SKIP LOCKED\n)\nUPDATE jobs SET status = 'RUNNING',\n lease_until = now() + interval '2 minutes'\nWHERE id IN (SELECT id FROM picked) RETURNING id;",
  },
  {
    id: "selfjoin",
    section: "Advanced reports",
    scenario: true,
    title: "List employees and the name of their manager.",
    answer:
      "Join the employees table to itself using two aliases. LEFT JOIN keeps top-level employees whose manager reference is null.",
    followUp: "What if we need every manager up the chain?",
    reply:
      "Use a recursive common table expression with a starting row and a recursive step. Include cycle protection for malformed reporting relationships.",
    code: "SELECT e.name AS employee, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id;",
  },
  {
    id: "bindsql",
    section: "Advanced reports",
    scenario: true,
    title: "A user searches for O’Neil. Why should you bind the value?",
    answer:
      "A prepared statement keeps SQL structure separate from the text value. The driver handles characters in the name. String concatenation can break the statement and create a security risk.",
    followUp: "Can a placeholder choose the sort direction?",
    reply:
      "It represents a value. Choose ordering from fixed supported options in the application. Define wildcard handling separately for LIKE searches.",
    code: "SELECT id, name FROM members WHERE name = ?;",
  },
];
