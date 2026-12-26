export default {
  topic: "java",
  id: "rankings",
  name: "Stream coding · salaries",
  title: "What does “second highest salary” actually mean?",
  related: [],
  drills: [
    {
      id: "rankings-1",
      section: "Stream coding · salaries",
      title:
        "How do I return all employees earning the second distinct salary?",
      answer:
        "Compute the amount once for each group. If present, filter the original group for employees with that amount. Keep every match because the salary can be shared.",
      followUp: "Can I use findFirst() on the employees?",
      reply:
        "Only if the contract asks for a single person. For all ties, collect the matching rows.",
      code: 'second(people).ifPresent(pay -> people.stream()\n    .filter(e -> e.pay == pay.intValue())\n    .forEach(e -> System.out.println(e.team + " " + e.pay)));',
      scenario: true,
    },
    {
      id: "rankings-2",
      section: "Stream coding · salaries",
      title: "Why is distinct() after map() important in this pipeline?",
      answer:
        "The Employee objects have their own identity. After mapping, equality compares the Integer salary values. This is the unit the question asks us to rank.",
      followUp: "What changes with BigDecimal amounts?",
      reply:
        "BigDecimal equality includes scale. Decide how to normalize amounts before treating numerically equal values as one salary.",
    },
    {
      id: "rankings-3",
      section: "Stream coding · salaries",
      title: "A department vanishes when all salaries tie. What went wrong?",
      answer:
        "Flattening only present Optional results discards departments without a second amount. Keep a result per original key and handle absence when displaying it.",
      followUp: "Would 0 be a safe replacement?",
      reply:
        "Only if the business explicitly reserves that value for missing data. Absence is clearer and also handles a real zero.",
      scenario: true,
    },
    {
      id: "rankings-4",
      section: "Stream coding · salaries",
      title: "Does skip(1) let sorted() stop after reading two employees?",
      answer:
        "The last row could contain the maximum salary. An ordinary full sort must account for all input before it knows which values belong first.",
      followUp: "What if the source is already in descending order?",
      reply:
        "With that ordering guaranteed, distinct().skip(1).findFirst() can stop once the second different amount appears.",
    },
    {
      id: "rankings-5",
      section: "Stream coding · salaries",
      title: "A candidate sorts with b.pay minus a.pay. What is the risk?",
      answer:
        "Integer subtraction can overflow and reverse the comparison for large values. Use Integer.compare(b.pay, a.pay) or Comparator.comparingInt followed by reversed().",
      followUp: "How would you test that comparator?",
      reply:
        "Include extreme integers in a unit test for the comparator and check both argument orders. Keep salary validation as a separate rule.",
      scenario: true,
    },
  ],
  check: [
    "For salaries 900, 900, 700, what does a descending sort followed by skip(1) and findFirst() return before we add distinct()?",
    2,
    ["700", "That requires collapsing the tie first."],
    ["Empty", "Two elements still remain after skipping the first."],
    ["900", "Only the first 900 is skipped. The second one remains."],
  ],
  body: `A placement team asks for the second-highest salary in each department. The Java team has salaries 900, 900 and 700. Should you report 900 or 700? Two correct-looking programs give different answers because they answer different questions.

## Settle ties before typing

If the interviewer wants the second employee after sorting, you need a tie breaker such as employee ID. If they want the second **distinct amount**, both 900s occupy first place. We will solve that version. A department with only one distinct salary must remain in the report with a missing result. We use whole units and assume salaries are present.

~~~sequence
Java|900, 900, 700|Group rows by department first. Otherwise another department’s salary might occupy the second position.
Distinct|900, 700|Extract the amounts before calling distinct(). Two different employees can earn the same amount.
Skip one|700|Skip the largest distinct amount and read the first remaining value. If there is none, keep the department with an empty Optional.
~~~

> Agar do logon ki salary 900 hai aur teesre ki 700, toh doosra employee 900 kama sakta hai. Doosri alag salary phir bhi 700 hai.

## Read the unfamiliar method reference

~~~unpack
workers.stream().map(Employee::salary).distinct()
workers.stream()|Source|Visit employees in this one department. Each element is still an Employee object.
.map(Employee::salary)|Transformation|Ask each employee for an Integer salary. Equivalent to map(e -> e.salary()).
.distinct()|Selection|Keep one representative of each equal salary. Calling this on employee objects instead would use employee equality.
~~~

## Run the Java 8 solution

This file uses Java 8 language features and library calls. The small Employee class keeps the input explicit. \`TreeMap::new\` gives the output a predictable department order.

~~~java
import java.util.*;
import java.util.stream.*;

public class TeamPay {
    static class Employee {
        final String team;
        final int pay;
        Employee(String team, int pay) {
            this.team = team;
            this.pay = pay;
        }
        Integer salary() { return pay; }
    }
    static Optional<Integer> second(List<Employee> workers) {
        return workers.stream().map(Employee::salary)
            .distinct().sorted(Comparator.reverseOrder())
            .skip(1).findFirst();
    }

    public static void main(String[] args) throws Exception {
        List<Employee> rows = Arrays.asList(
            new Employee("Java", 900), new Employee("Java", 700),
            new Employee("Java", 900), new Employee("QA", 800));
        Map<String, List<Employee>> teams = rows.stream().collect(
            Collectors.groupingBy(e -> e.team, TreeMap::new, Collectors.toList()));
        teams.forEach((team, people) -> System.out.println(team + " " +
            second(people).map(String::valueOf).orElse("missing")));
    }
}
~~~

~~~output
Java 700
QA missing
~~~

Read the collector inside out. \`Collectors.toList()\` gathers employees sharing a key. The lambda supplies that key. The map factory chooses where to store the groups. Each list then gets its own call to \`second()\`.

For QA the only value disappears after \`skip(1)\`. \`findFirst()\` gives an empty Optional, so the display says missing. Returning zero could invent a salary that nobody earns.

## Break it in two different ways

Remove \`distinct()\`. Java now prints 900 because sorting did not remove the tie. Restore it and remove \`Comparator.reverseOrder()\` from \`sorted()\`. Ascending order gives 700 then 900, so the wrong answer is again 900. A failing result alone cannot identify the cause.

To separate these bugs, test with 900, 700, 500 as well as the original data. For the three different salaries both directions still put 700 in the middle. Add 300. Now ascending gives 500 while descending gives 700. Good tests distinguish the competing explanations.

## When the input will not fit

Sorting k distinct salaries can take O(k log k) per team after deduplication. The grouped lists also retain every employee. For a huge file keep only the largest and second-largest **different** amounts per team. On a new maximum move the previous maximum down. Ignore a repeated maximum. Otherwise replace the second value only if the candidate is larger. This needs one pass and two stored amounts per team. Use absent values until real numbers arrive.`,
};
