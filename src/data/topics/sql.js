export default [
  {
    id: "keys",
    section: "Relational design",
    title: "How do primary, foreign and unique keys differ?",
    answer:
      "A primary key identifies a row and cannot be null. A foreign key checks that a referenced value exists when required. A unique constraint protects another identifier such as a non-null ISBN.",
    followUp: "Can a primary key contain two columns?",
    reply:
      "Yes. A composite key on student_id and course_id can allow a student to enroll in a given course only once.",
  },
  {
    id: "normalize",
    section: "Relational design",
    title: "Why replace a string list with a table?",
    answer:
      "When several IDs live in one text field, searching and validating a single ID is awkward. I can store one relationship per row and use foreign keys to reject unknown IDs.",
    followUp: "Give a library example.",
    reply:
      "Use book_author(book_id, author_id) with both columns as the primary key. A book can have many authors and repeating the same pair is rejected.",
  },
  {
    id: "normalforms",
    section: "Relational design",
    title: "Explain 1NF, 2NF and 3NF with enrollment data.",
    answer:
      "Use one enrollment per row with one value per field. With a student and course composite key, move fields such as student name that depend on only one part to their own table. Move department name behind department ID to avoid a transitive dependency.",
    followUp: "When is denormalization reasonable?",
    reply:
      "A measured read bottleneck might justify a summary table. Decide who updates it, how fresh it must be and how to rebuild it.",
  },
  {
    id: "delete",
    section: "Relational design",
    title: "DELETE, TRUNCATE or DROP in PostgreSQL?",
    answer:
      "DELETE removes matching rows. TRUNCATE removes all rows with a stronger table lock and no row-by-row delete processing. DROP removes the table definition too.",
    followUp: "Can TRUNCATE roll back?",
    reply:
      "PostgreSQL supports rolling back TRUNCATE inside a transaction. Other engines differ. Check foreign keys, triggers and locking before choosing a bulk operation.",
  },
  {
    id: "null",
    section: "Relational design",
    title: "Why does column = NULL miss rows?",
    answer:
      "NULL means unknown. Ordinary equality with NULL produces unknown, and WHERE keeps only true rows. Use IS NULL. COALESCE chooses the first non-null value.",
    followUp: "What does COUNT(amount) ignore?",
    reply:
      "Rows where amount is null. COUNT(*) counts rows. Treat a missing amount as zero only if that matches the business rule.",
  },
  {
    id: "left",
    section: "Query practice",
    title: "How do you include students with zero loans?",
    answer:
      "Start with students and LEFT JOIN loans. A student without a match still gets a row with null loan fields.",
    followUp: "Why count l.id instead of COUNT(*)?",
    reply:
      "COUNT(l.id) ignores nulls, giving zero. COUNT(*) includes the unmatched student row and would give one.",
    code: "SELECT s.id, COUNT(l.id) AS loans\nFROM students s\nLEFT JOIN loans l ON s.id = l.student_id\nGROUP BY s.id;",
  },
  {
    id: "leftfilter",
    section: "Query practice",
    scenario: true,
    title: "Why did a LEFT JOIN lose customers without paid orders?",
    answer:
      "A filter on the right table in WHERE rejects the null-extended rows. Put the paid condition in ON to preserve all customers and count only paid matches.",
    followUp: "What should a customer with only failed orders show?",
    reply: "One customer row with a paid count of zero.",
    code: "SELECT c.id, COUNT(o.id) AS paid\nFROM customers c LEFT JOIN orders o\n  ON o.customer_id = c.id AND o.status = 'PAID'\nGROUP BY c.id;",
  },
  {
    id: "having",
    section: "Query practice",
    title:
      "Find customers with at least three paid orders. Where does each filter go?",
    answer:
      "WHERE removes unpaid rows before grouping. GROUP BY creates one group per customer. HAVING keeps groups whose count meets the requirement.",
    followUp: "Can I use COUNT(*) in WHERE here?",
    reply: "No. That count exists only after grouping at this query level.",
    code: "SELECT customer_id, COUNT(*) AS paid\nFROM orders WHERE status = 'PAID'\nGROUP BY customer_id HAVING COUNT(*) >= 3;",
  },
  {
    id: "second",
    section: "Query practice",
    title: "Find the second-highest distinct salary.",
    answer:
      "I find the maximum salary, exclude all rows equal to it, then take the maximum of what remains.",
    followUp: "What about [90, 90, 80]?",
    reply:
      "The result is 80. With only one distinct salary, MAX over the remaining empty set returns NULL.",
    code: "SELECT MAX(salary) FROM employees\nWHERE salary < (SELECT MAX(salary)\n                FROM employees);",
  },
  {
    id: "rank",
    section: "Query practice",
    scenario: true,
    title: "How do you find the top two distinct salaries in every department?",
    answer:
      "Use DENSE_RANK partitioned by department. It gives equal values the same number and leaves no gaps. Filter in an outer query because the rank is computed after WHERE.",
    followUp: "What about 100, 100, 90?",
    reply:
      "DENSE_RANK gives 1, 1, 2. RANK gives 1, 1, 3. ROW_NUMBER gives separate positions and needs a tie-breaker for predictable order.",
    code: "WITH ranked AS (\n SELECT id, dept, salary,\n DENSE_RANK() OVER (PARTITION BY dept\n   ORDER BY salary DESC) AS pos\n FROM employees WHERE salary IS NOT NULL\n)\nSELECT * FROM ranked WHERE pos <= 2;",
  },
  {
    id: "latest",
    section: "Query practice",
    scenario: true,
    title: "Return one latest transaction per wallet when timestamps can tie.",
    answer:
      "Assign row numbers within each wallet ordered by timestamp descending. Use ID as a tie-breaker when the requirement is one row per wallet. If all tied rows are wanted, rank by timestamp alone.",
    followUp: "What index would you consider?",
    reply:
      "A composite index on wallet_id, created_at DESC, id DESC. Verify the plan on realistic data.",
    code: "WITH numbered AS (\n SELECT t.*, ROW_NUMBER() OVER (\n  PARTITION BY wallet_id ORDER BY created_at DESC, id DESC\n ) AS rn FROM transfers t\n)\nSELECT * FROM numbered WHERE rn = 1;",
  },
  {
    id: "balance",
    section: "Query practice",
    scenario: true,
    title: "Calculate a running balance per account.",
    answer:
      "I would sum signed ledger entries in posting order with a window function. Unlike GROUP BY it retains every entry. Include an opening entry when the account starts above zero.",
    followUp: "Why specify ROWS and an ID?",
    reply:
      "The ID breaks timestamp ties. ROWS makes the frame advance entry by entry. For a date range include the starting balance before filtering.",
    code: "SELECT wallet_id, id, amount,\n SUM(amount) OVER (PARTITION BY wallet_id\n ORDER BY posted_at, id\n ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS balance\nFROM ledger;",
  },
  {
    id: "exists",
    section: "Query practice",
    scenario: true,
    title: "Which members have never borrowed a book?",
    answer:
      "Use a correlated NOT EXISTS. For each member the subquery checks whether a matching loan exists. The outer query keeps only members without a match.",
    followUp: "Why be careful with NOT IN?",
    reply:
      "A NULL in the subquery can make comparisons unknown and exclude otherwise valid results.",
    code: "SELECT m.id FROM members m\nWHERE NOT EXISTS (\n SELECT 1 FROM loans l WHERE l.member_id = m.id\n);",
  },
  {
    id: "duplicates",
    section: "Query practice",
    scenario: true,
    title: "How do you detect duplicate emails ignoring case?",
    answer:
      "I group by the chosen normalized value and keep groups with more than one row. Before merging, verify which records really belong together.",
    followUp: "How would you prevent repeats?",
    reply:
      "In PostgreSQL a unique index on lower(trim(email)) can enforce the same rule if the product treats email addresses this way. Decide separately how to handle nulls.",
    code: "SELECT lower(trim(email)) AS address, COUNT(*)\nFROM users WHERE email IS NOT NULL\nGROUP BY lower(trim(email)) HAVING COUNT(*) > 1;",
  },
  {
    id: "fanout",
    section: "Query practice",
    scenario: true,
    title: "Why does joining payments and order lines inflate revenue?",
    answer:
      "Two payments joined to three lines can produce six rows. Aggregate each child table to one row per order first, then join the summaries.",
    followUp: "Would SUM(DISTINCT amount) fix it?",
    reply:
      "No. Two genuine payments can have the same amount. Deduplicate by identity or correct the join cardinality.",
    code: "WITH paid AS (\n SELECT order_id, SUM(amount) total FROM payments GROUP BY order_id\n), items AS (\n SELECT order_id, COUNT(*) qty FROM lines GROUP BY order_id\n)\nSELECT p.order_id, p.total, i.qty FROM paid p\nJOIN items i ON i.order_id = p.order_id;",
  },
  {
    id: "union",
    section: "Query practice",
    title: "UNION or UNION ALL when combining archives?",
    answer:
      "UNION removes duplicate result rows. UNION ALL preserves every row and skips that deduplication work. Both sides need matching column counts and compatible types.",
    followUp: "What if the same transaction appears in both sources?",
    reply:
      "Use the business ID and a clear precedence rule such as the latest version. UNION compares the entire selected row.",
  },
  {
    id: "index",
    section: "Performance & consistency",
    title: "When is an index useful?",
    answer:
      "An index helps the database locate matching rows without scanning the entire table. For frequent searches by ISBN, a B-tree index on ISBN is a good candidate.",
    followUp: "What does it cost?",
    reply:
      "It takes storage and needs updates on writes. Compare plans with EXPLAIN and test with realistic data. A small table may still be faster to scan.",
  },
  {
    id: "composite",
    section: "Performance & consistency",
    scenario: true,
    title: "Which index helps recent orders for one customer?",
    answer:
      "For equality on customer_id followed by a date range or sort, I would start with a B-tree on customer_id, created_at and id. It puts each customer’s ordered rows together.",
    followUp: "Will this always help a query filtering only by date?",
    reply:
      "No. Without a leading customer restriction it may scan many entries. Inspect the plan and consider a separate index for global reports.",
  },
  {
    id: "plan",
    section: "Performance & consistency",
    scenario: true,
    title: "A query slowed down after an import. What do you inspect?",
    answer:
      "I compare estimated rows with actual rows, index usage, joins, sorts and buffer reads. PostgreSQL ANALYZE refreshes planner statistics. Check whether a large result makes a sequential scan sensible.",
    followUp: "Is EXPLAIN ANALYZE safe for every statement?",
    reply:
      "It executes the statement. Use plain EXPLAIN first and run actual measurements on safe representative data.",
    code: "EXPLAIN (ANALYZE, BUFFERS)\nSELECT id FROM orders WHERE customer_id = 7;",
  },
  {
    id: "cursor",
    section: "Performance & consistency",
    scenario: true,
    title:
      "Scrolling through millions of transactions gets slower on later pages. Why?",
    answer:
      "A deep OFFSET may scan and discard many earlier rows. Keyset pagination starts after the last ordered pair using a matching index. Use non-null stable sort values.",
    followUp: "Can users jump to page 800?",
    reply:
      "Not directly without a cursor or a separate index of page boundaries. This trade-off works well for feeds.",
    code: "SELECT * FROM transfers\nWHERE wallet_id = :wallet\n AND (created_at, id) < (:last_time, :last_id)\nORDER BY created_at DESC, id DESC LIMIT 20;",
  },
  {
    id: "acid",
    section: "Performance & consistency",
    title: "What does ACID mean for a transfer?",
    answer:
      "Atomicity commits both account changes together. Consistency preserves defined rules. Isolation controls how concurrent transactions see changes. Durability keeps acknowledged commits through failures under the configured guarantees.",
    followUp: "Does ACID prevent a negative balance automatically?",
    reply:
      "No. Define the rule using constraints and a conditional debit. Check the affected row count before crediting.",
  },
  {
    id: "mvcc",
    section: "Performance & consistency",
    title: "How does PostgreSQL MVCC work?",
    answer:
      "An update creates a new row version. A normal reader uses a snapshot to decide which version is visible. This lets ordinary reads continue while a writer changes a row. Competing writers can still block each other.",
    followUp: "What does VACUUM do?",
    reply:
      "It makes space from obsolete versions reusable once no active snapshot needs them. Long transactions can delay that cleanup. ANALYZE collects planner statistics.",
  },
  {
    id: "isolation",
    section: "Performance & consistency",
    scenario: true,
    title:
      "Two SELECTs in one PostgreSQL transaction show different totals. Why?",
    answer:
      "At Read Committed each statement gets a fresh snapshot. Another transaction can commit between reads. Repeatable Read gives a stable transaction snapshot for a consistent report.",
    followUp: "When do you need Serializable?",
    reply:
      "When concurrent decisions across rows must behave like some serial order. Be ready to retry the entire transaction after a serialization failure.",
  },
  {
    id: "copy",
    section: "Performance & consistency",
    scenario: true,
    title: "How can two people try to borrow the last copy safely?",
    answer:
      "Use one conditional update inside a transaction. If it changes one row, create the loan. If it changes zero rows, no eligible copy was found.",
    followUp: "What if creating the loan fails?",
    reply:
      "Roll back the transaction so the copy count is restored. Both writes need to use the same transaction.",
    code: "UPDATE books SET copies = copies - 1\nWHERE id = ? AND copies > 0;",
  },
  {
    id: "upsert",
    section: "Performance & consistency",
    scenario: true,
    title: "A webhook is delivered twice. How do you record it once?",
    answer:
      "Enforce a unique key on provider and event ID. Insert with ON CONFLICT DO NOTHING and process only if a row was inserted. Keep the local business update in that same transaction.",
    followUp: "What if delivery must call another system?",
    reply:
      "Persist a pending action in the transaction. A worker can deliver it with an idempotency key. The local unique constraint alone cannot protect a remote call.",
    code: "INSERT INTO inbox(provider, event_id)\nVALUES (:provider, :event)\nON CONFLICT (provider, event_id) DO NOTHING\nRETURNING event_id;",
  },
];
