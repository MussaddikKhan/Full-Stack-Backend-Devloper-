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

## Trace a running balance

For each wallet, sum signed amounts from the beginning through the current row. Use \`ORDER BY posted_at, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\` inside the window. The ID gives equal timestamps a stable order. A credit of 100 and a debit of 20 yield balances 100 then 80.

Filtering to today before calculating the window removes yesterday’s history. If the question asks for the real balance at each transaction today, calculate with opening history and filter afterwards, or supply a verified opening balance.

> Group by mein rows combine ho jaati hain. Window function mein har employee apni row pe rehta hai, bas ek naya calculated column milta hai.

Try LAG on daily sales. If Tuesday has no row, Wednesday compares with Monday. Build a calendar first when “previous day” literally means yesterday.`,
};
