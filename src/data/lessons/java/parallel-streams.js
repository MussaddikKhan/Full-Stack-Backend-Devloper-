export default {
  topic: "java",
  id: "parallel-streams",
  name: "Reduction & parallel streams",
  title: "Why a parallel total can be wrong",
  related: [],
  drills: [
    {
      id: "parallel-speedup",
      section: "Reduction & parallel streams",
      title: "If 20 percent of work is serial, how much can parallelism help?",
      answer:
        "Under Amdahl’s fixed-work model even unlimited workers leave the serial fifth. The theoretical upper bound is five times.",
      followUp: "What about four workers?",
      reply:
        "Ignoring overhead the time fraction is 0.2 plus 0.8 divided by four, giving a speedup of 2.5. Coordination can reduce it further.",
    },
    {
      id: "parallel-streams-1",
      section: "Reduction & parallel streams",
      title:
        "Why can parallel search return a later invoice before an earlier match?",
      answer:
        "A parallel findAny() can accept the first worker’s match. If earliest means earliest by date, establish date ordering and use findFirst(), or compute the minimum qualifying date explicitly.",
      followUp: "How does short-circuiting help?",
      reply:
        "Once the result is known some remaining work can be avoided. Parallel tasks may already have started.",
    },
    {
      id: "parallel-streams-2",
      section: "Reduction & parallel streams",
      title:
        "What do anyMatch(), allMatch() and noneMatch() return for empty input?",
      answer:
        "They return false, true and true respectively. No element exists to satisfy anyMatch() or contradict the universal conditions.",
      followUp: "What if empty input is invalid?",
      reply: "Validate non-emptiness separately.",
    },
    {
      id: "parallel-streams-3",
      section: "Reduction & parallel streams",
      title: "Why can sorted().limit(5) be expensive?",
      answer:
        "A general unsorted source may require consuming and sorting all input before returning the first elements. Reversing those operations changes the question.",
      followUp: "What about distinct and skip?",
      reply:
        "Distinct tracks seen values. Ordered skip has to respect which elements are earlier.",
      scenario: true,
    },
    {
      id: "parallel-streams-4",
      section: "Reduction & parallel streams",
      title: "What makes Spliterator useful for parallel work?",
      answer:
        "It can traverse elements and try to divide the remaining elements into parts. Characteristics such as ORDERED and SIZED tell the library what to assume.",
      followUp: "Why might splitting be uneven?",
      reply:
        "Some sources split poorly or contain elements with wildly different processing costs.",
    },
    {
      id: "parallel-streams-5",
      section: "Reduction & parallel streams",
      title:
        "What is the difference between RecursiveTask and RecursiveAction?",
      answer:
        "A RecursiveTask returns a computed result. RecursiveAction performs work without returning a result.",
      followUp: "Why set a minimum task size?",
      reply:
        "Tiny subtasks can cost more to schedule and combine than to compute directly.",
    },
  ],
  check: [
    "Where should a single handling fee enter a parallel sum?",
    2,
    ["As each partition’s initial value", "That can add it several times."],
    ["Inside every mapping operation", "That charges one fee per entry."],
    ["After the reduction", "Add once after summing with identity zero."],
  ],
  body: `A sequential test gives the right answer. After switching to parallelStream() the arithmetic changes. Before blaming threads, ask whether splitting the input into groups should preserve the result.

## The ₹10 fee that gets charged twice

A basket contains items costing 1, 2, 3 and 4. Add a one-time delivery charge of 10. The answer should be 20. Now let two people each add half the items, starting each person’s total at 10. They return 13 and 17. That makes 30. Nobody made a mistake in addition.

~~~unpack
int total = 10 + xs.parallelStream().reduce(0, Integer::sum);
10 +|One-time charge|Add the delivery fee once, outside the work that can be split.
xs.parallelStream()|Source|Allow Java to divide the entries into groups. The number of groups is a runtime choice.
.reduce(0, Integer::sum)|Reduction|Use addition to collapse many values into one. Starting each group at zero leaves every subtotal unchanged.
~~~

Two rules let this work for any grouping. Adding zero changes nothing, so it is the **identity** for addition. And adding 1 to the sum of 2 and 3 gives the same answer as adding 3 to the sum of 1 and 2. That property is called **associativity**. Try the same exercise with subtraction to see why the rule matters.

## Combine partial work on paper

A reduction combines elements into one value. Its identity is a starting value that leaves the result unchanged, such as zero for addition. Associativity means regrouping produces the same result. Adding 1, 2 and 3 works with either grouping. Subtracting them does not.

For a parallel sum, two workers can start from zero and combine totals. If each starts with a fee of ten, you charge the fee repeatedly. Add one global fee after the reduction.

## Compare a split with one pass

~~~java
import java.util.List;

public class SplitSum {
    public static void main(String[] args) throws Exception {
        var xs = List.of(1, 2, 3, 4);
        System.out.println(xs.stream().reduce(10, Integer::sum));
        int left = xs.subList(0, 2).stream().reduce(10, Integer::sum);
        int right = xs.subList(2, 4).stream().reduce(10, Integer::sum);
        System.out.println(left + right);
        System.out.println(10 + xs.parallelStream().reduce(0, Integer::sum));
    }
}
~~~

~~~output
20
30
20
~~~

The first call starts with 10 once and adds 1 + 2 + 3 + 4. The answer 20 looks correct. The second calculation deliberately shows us what happens if the same starting rule is applied to two pieces.

| Piece | Calculation | Subtotal |
| --- | --- | --- |
| Left | 10 + 1 + 2 | 13 |
| Right | 10 + 3 + 4 | 17 |
| Combined | 13 + 17 | 30 |

A parallel stream may choose a different number of pieces, so you cannot fix this by subtracting 10 afterwards. Start each piece with zero and add the one-time fee after the reduction. Even with an empty list, that formula still adds 10. If empty baskets get free delivery, make that a separate explicit rule.

> Har worker ne apne hisaab mein fees jod di. Bill ek hi hai, isliye fees sabka total milne ke baad ek baar jodo.

## Debug missing entries under load

Parallel forEach() appending to a shared ArrayList is unsafe. Replace it with \`map(...).toList()\` on Java 17. Remove external mutations from intermediate operations. Even a peek used for counting can be skipped when a terminal count can use known source size.

Parallel streams often run work in the common ForkJoinPool. Tasks split, compute and combine. Workers can steal queued tasks from peers. Blocking a worker on a remote request wastes compute capacity. Prefer explicit bounded concurrency for network requests and measure small workloads sequentially first.`,
};
