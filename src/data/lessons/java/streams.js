export default {
  topic: "java",
  id: "streams",
  name: "Streams & collectors",
  title: "Reading a stream one element at a time",
  related: ["streams", "flatmap", "duplicate", "parallel", "reduce"],
  drills: [
    {
      id: "streams-1",
      section: "Streams & collectors",
      title: "Can you call two terminal operations on the same stream?",
      answer:
        "No. A stream is consumed once. Obtain a new stream from a reusable source if you need another traversal.",
      followUp: "What if the source is a file?",
      reply:
        "Open a fresh stream when necessary and close it with try-with-resources.",
    },
    {
      id: "streams-2",
      section: "Streams & collectors",
      scenario: true,
      title: "Why did my log inside peek never run for count?",
      answer:
        "A stream implementation may compute the count from known size without traversing each element. Intermediate side effects are unreliable for required work.",
      followUp: "Where should required logging go?",
      reply:
        "Use an explicit operation at the business boundary. Use peek only for optional observation while debugging.",
    },
    {
      id: "streams-3",
      section: "Streams & collectors",
      title: "How do findFirst() and findAny() differ?",
      answer:
        "findFirst() respects encounter order when defined. findAny() can choose any matching element, which gives parallel execution more flexibility.",
      followUp: "What do they return for an empty stream?",
      reply: "An empty Optional or its primitive counterpart.",
    },
    {
      id: "streams-4",
      section: "Streams & collectors",
      title: "When is partitioningBy() clearer than groupingBy()?",
      answer:
        "For exactly two groups decided by a predicate, partitioningBy() gives true and false buckets.",
      followUp: "What happens when all elements pass?",
      reply:
        "The false bucket still exists with an empty result for the default list collector.",
    },
    {
      id: "streams-5",
      section: "Streams & collectors",
      scenario: true,
      title: "Why can a filter after limit give fewer than five matches?",
      answer:
        "Limiting first inspects only the first five inputs. Some of them can fail the filter.",
      followUp: "How do I ask for the first five qualifying items?",
      reply:
        "Filter first, then limit to five. Preserve encounter order if first has business meaning.",
    },
  ],
  body: `A report needs the total value of successful payments. Imagine amounts 100, -20, 50 and 0. For this exercise a positive value means a successful charge. We want to keep positives, subtract a fixed fee of 5 from each, then add the results.

## Follow a single payment

A stream is a way to describe what we want to do as we visit a sequence of values. For this report we have four payments. Before learning any new method names, trace the ₹100 payment through the calculation.

~~~unpack
amounts.stream().filter(n -> n > 0).mapToInt(n -> n - 5).sum();
amounts.stream()|Source|Start from the values in the list. The original list will still contain all four amounts afterwards.
.filter(n -> n > 0)|Selection|Keep the amount only if it is positive. The 100 passes. A refund of −20 would stop here.
.mapToInt(n -> n - 5).sum()|Conversion and total|Subtract the fee from each kept amount. Add those new numbers together. This first payment contributes 95.
~~~

~~~sequence
Input|100, −20, 50, 0|We have four input values. The report should exclude the refund and the zero amount.
Keep and adjust|95, 45|Only 100 and 50 pass. Subtract 5 from each of those two payments. The fee is charged twice.
Total|140|Adding the two adjusted amounts gives 140. Subtracting only once at the end would incorrectly give 145.
~~~

The middle box shows the values that reach the sum. A sequential stream can send one payment through all these steps before looking at the next. It does not need to build a second list.

## First write the loop

~~~java
List<Integer> amounts = Arrays.asList(100, -20, 50, 0);
int total = 0;
for (int n : amounts) {
    if (n > 0) total += n - 5;
}
~~~

The accumulator starts at zero. The first payment adds 95. The negative value is skipped. The third adds 45. Zero is skipped. The result is 140. The stream version expresses those operations in the same order.

~~~java
int net = amounts.stream()
    .filter(n -> n > 0)
    .mapToInt(n -> n - 5)
    .sum();
~~~

## Which lines actually run?

A collection stores values. A stream describes a traversal over a source. Intermediate operations such as filter and map prepare steps. A terminal operation such as sum, collect or findFirst() asks for a result. Without a terminal operation this pipeline does no traversal.

| Input | Passes filter? | Mapped amount | Running sum |
| --- | --- | --- | --- |
| 100 | Yes | 95 | 95 |
| -20 | No | Skipped | 95 |
| 50 | Yes | 45 | 140 |
| 0 | No | Skipped | 140 |

A sequential pipeline can carry one element through several operations before requesting the next. Replace sum with findFirst() and the stream can often stop after the first qualifying result. Sorting the entire input may require buffering it before returning anything.

## Group by a business key

~~~java
Map<Integer, Long> byLength = Arrays.asList("SQL", "JPA", "Java")
    .stream()
    .collect(Collectors.groupingBy(
        String::length, Collectors.counting()));
~~~

Import \`java.util.stream.Collectors\`. The classifier takes a title and produces its length. SQL and JPA both enter group 3. Java enters group 4. The downstream collector counts each group, producing counts 2 and 1. If we used \`toMap(String::length, s -> s)\` the second length-three value would have no merge rule and fail.

\`map\` gives one output per input. If an order gives a list of lines, map produces a stream of lists. \`flatMap(order -> order.lines().stream())\` opens each list and passes its individual lines downstream.

## The parallel trap

Calling \`parallelStream()\` lets workers process separate chunks. A shared ArrayList updated by forEach() can lose entries. A collector instead allows independent partial results to be combined. That helps only when the operation can be combined correctly. Addition works. Subtracting in arbitrary groups can change the answer.

> Stream dekhte hi parallel mat lagao. Pehle paper pe do elements ka flow banao, phir dekho kis step ko poora input chahiye.

For Java 8 collect into a list with \`collect(Collectors.toList())\`. Java 16 introduced \`Stream.toList()\`, whose result is unmodifiable. If callers must append, choose \`Collectors.toCollection(ArrayList::new)\` explicitly. When an interview specifies Java 8 this version distinction matters.

## Run a loop and pipeline side by side

Now let the loop check our stream calculation. Both versions use the same fee of 5 per successful payment. Each should print the 140 we calculated by hand.

~~~java
import java.util.*;

public class Sales {
    public static void main(String[] args) throws Exception {
        List<Integer> amounts = List.of(100, -20, 50, 0);
        int total = 0;
        for (int amount : amounts) {
            if (amount > 0) total += amount - 5;
        }
        int result = amounts.stream()
            .filter(x -> x > 0)
            .mapToInt(amount -> amount - 5)
            .sum();
        System.out.println(total);
        System.out.println(result);
        if (total != result) throw new AssertionError("Report differs");
    }
}
~~~

~~~output
140
140
~~~

The two 140s came from independent paths. The loop updates \`total\` on each successful payment. The stream filters out the refund and the zero, turns 100 and 50 into 95 and 45, then \`sum()\` combines them. Printing both lets us check the maths before we trust the shorter form.

Change only the stream condition to \`x > 50\`. The payment of exactly 50 now disappears. The loop still gives 140, the stream gives 95 and the difference is 45. That difference matches one payment after its fee. The final assertion reports the disagreement instead of silently publishing a smaller number.

One more boundary is worth discussing. A payment of 3 would contribute −2. Is that a valid loss, or should the fee be capped? Settle that rule with the business before changing either calculation.`,
};
