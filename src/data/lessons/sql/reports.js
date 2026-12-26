export default {
  topic: "sql",
  id: "reports",
  name: "Window functions",
  title: "Ranking, running totals and ties",
  related: ["second", "rank", "latest", "balance", "dates", "lag"],
  drills: [
    {
      id: "reports-1",
      section: "Window functions",
      title: "What is a window frame?",
      answer:
        "Within a partition it specifies the subset of rows a frame-sensitive calculation such as a running sum can see for the current row.",
      followUp: "How do you compute a moving total for three rows?",
      reply:
        "Use ROWS BETWEEN 2 PRECEDING AND CURRENT ROW. Early rows have fewer predecessors.",
    },
    {
      id: "reports-2",
      section: "Window functions",
      scenario: true,
      title:
        "Why did every transaction at the same time display the same running balance?",
      answer:
        "A default range frame can include all peers with the same ordering value. Equal timestamps then share the same cumulative result.",
      followUp: "How would you make it entry-by-entry?",
      reply:
        "Choose a unique ordered tie-breaker and use an explicit ROWS frame. Verify the tie-break matches posting order.",
    },
  ],
  body: `Management wants an employee’s salary and their position within the department. GROUP BY department produces one summary per department. That would lose the individual employee rows we still need. A window function calculates across related rows while keeping each row.

## Rank a team with a tie

The practice data puts Sara and Joe at 100, Anu at 90 and Ben at 50 in the Java department. Suppose two people sharing the highest salary should both see rank one. What number should Anu get? Your answer chooses the ranking function.

~~~sequence
Highest|100, 100|Both employees have the same salary. DENSE_RANK() and RANK() give each rank 1 when ordered by salary alone.
Next|90|DENSE_RANK() gives Anu 2 because this is the second distinct salary. RANK() gives 3 because two people are ahead.
Last|50|Ben gets dense rank 3 or ordinary rank 4. All four employees are still present in the result.
~~~

If you add the employee ID to the ranking order, 100 with ID 1 and 100 with ID 2 stop being ties. To keep equal salaries tied while making the display predictable, sort by ID in the final output order instead.

## Read the window out loud

~~~sql
SELECT id, dept, salary,
       DENSE_RANK() OVER (
         PARTITION BY dept ORDER BY salary DESC
       ) AS position
FROM employees
WHERE salary IS NOT NULL
ORDER BY dept, salary DESC, id;
~~~

For each employee, look only at others in the same department. Put the largest salary first. Give tied salaries the same position and move to the next distinct salary without gaps. The outer ORDER BY controls display order. The one inside OVER controls the calculation.

| Salary | ROW_NUMBER with ID tie-break | RANK by salary | DENSE_RANK by salary |
| --- | --- | --- | --- |
| 100 | 1 | 1 | 1 |
| 100 | 2 | 1 | 1 |
| 90 | 3 | 3 | 2 |
| 50 | 4 | 4 | 3 |

If the interviewer asks for “top two”, ask whether they want two people or everyone earning one of the two largest distinct salaries. The first answer uses row numbers with a stable tie-breaker. The second uses dense rank. Adding the unique employee ID inside the dense ranking order would accidentally break salary ties.

## Filter after ranking

Window values are not available to WHERE at the same query level. Wrap the calculation in a common table expression, which gives an intermediate result a name, then filter it.

~~~sql
WITH ranked AS (
  SELECT id, salary, dept,
    DENSE_RANK() OVER (
      PARTITION BY dept ORDER BY salary DESC
    ) AS pay_rank
  FROM employees WHERE salary IS NOT NULL
)
SELECT * FROM ranked WHERE pay_rank <= 2;
~~~

The sample dataset returns employees 1, 2 and 3. Two ranks produced three people. The question “how many rows should I expect?” is part of the solution.

## Follow one wallet through two transactions

The practice ledger has two entries with the same timestamp. Wallet 1 receives 100 and spends 20. A summary can tell us that 80 is left. A bank statement must also show the balance **after the first entry**.

~~~sql
SELECT id, wallet_id, amount,
       SUM(amount) OVER (
         PARTITION BY wallet_id
         ORDER BY posted_at, id
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS balance
FROM ledger
ORDER BY wallet_id, posted_at, id;
~~~

Read the window from top to bottom. \`PARTITION BY\` starts a separate calculation for each wallet. The time and ID order the entries, including ties. The frame beginning at \`UNBOUNDED PRECEDING\` means “start at the first row of this wallet”. The other end is the row currently being displayed.

| ID | Amount | Included so far | Balance |
| --- | --- | --- | --- |
| 1 | 100 | 100 | 100 |
| 2 | −20 | 100 − 20 | 80 |

If you filter out yesterday’s credit before computing today’s balance, the result could wrongly show −20. Calculate the running balances first and filter the displayed dates in an outer query, or supply a verified opening balance.

The same ordering issue affects \`LAG()\`. It reads the preceding row. If Tuesday has no row, Wednesday compares with Monday. Fill the calendar first when you really mean the previous day.`,
};
