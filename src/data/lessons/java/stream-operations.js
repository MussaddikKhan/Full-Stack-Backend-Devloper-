export default {
  topic: "java",
  id: "stream-operations",
  name: "Streams after Java 8",
  title: "Stop at the first error or skip every bad row?",
  related: [],
  drills: [
    {
      id: "stream-operations-1",
      section: "Streams after Java 8",
      title: "How do you quarantine the damaged row and every row after it?",
      answer:
        "On an ordered Java 9+ stream, dropWhile(valid) discards only the valid prefix. The first invalid row stays in the remainder.",
      followUp: "Why does filter(invalid) give a different result?",
      reply:
        "It tests every row separately. A valid row after the first error would be lost from the quarantine report.",
      scenario: true,
    },
    {
      id: "stream-operations-2",
      section: "Streams after Java 8",
      title: "When would you prefer mapMulti() to flatMap()?",
      answer:
        "When each element expands to a few results and a simple callback is clearer than constructing small streams. I would measure a claimed speedup.",
      followUp: "May I save the downstream consumer for later?",
      reply:
        "No. The consumer is scoped to the mapping callback. Use it only during that call.",
    },
    {
      id: "stream-operations-3",
      section: "Streams after Java 8",
      title:
        "The count and sum disagree after two file scans. How can you avoid it?",
      answer:
        "Use one traversal to compute both summaries. Collectors.teeing() combines two collector results over the same inputs. In Java 8 use a loop or a custom accumulator.",
      followUp: "Does that solve concurrent edits to the source file?",
      reply:
        "It removes the gap between two scans. For a stable input also arrange an immutable file or snapshot.",
      scenario: true,
    },
    {
      id: "stream-operations-4",
      section: "Streams after Java 8",
      title: "Why can parallel takeWhile() on an ordered stream be expensive?",
      answer:
        "Workers must agree on the first boundary in encounter order. Later partitions cannot simply take their own prefixes independently.",
      followUp: "Should I call unordered() for speed?",
      reply:
        "Only if the meaning allows any qualifying subset. For this damaged file that would change the requirement.",
    },
    {
      id: "stream-operations-5",
      section: "Streams after Java 8",
      title:
        "What is the Java 8 equivalent of Stream.toList() if I need to append a result?",
      answer:
        "Use collect(Collectors.toCollection(ArrayList::new)). This explicitly creates a modifiable list.",
      followUp: "Is Collectors.toList() guaranteed to give ArrayList?",
      reply:
        "No. Its contract does not promise that concrete class or mutability. Stream.toList() since Java 16 produces an unmodifiable list.",
    },
  ],
  check: [
    "On the ordered stream 4, 7, −1, 9 what does dropWhile(n -> n >= 0) retain?",
    0,
    ["−1 and 9", "The first failing item starts the remainder."],
    ["Only −1", "That is what filtering for negative values would do."],
    ["Only 9", "The boundary element itself is kept."],
  ],
  body: `An importer receives 4, 7, −1, 9. A negative amount indicates a damaged record. One report should keep all valid rows. A second should show only the safe prefix before the first error. These reports must give different answers.

## Trace where evaluation stops

~~~sequence
Read|4, 7|Both reports accept the first two amounts. The prefix is still intact.
Boundary|−1|filter() rejects this element and continues. On this ordered source takeWhile() stops the prefix here.
Remainder|9|filter() includes 9. dropWhile() keeps the first failing value and everything after it, including 9.
~~~

> Galat row ko chhodkar baaki file padhni hai, ya galat row aate hi rukna hai? Isi ek decision se \`filter()\` aur \`takeWhile()\` ka farq samajh aata hai.

Both \`takeWhile()\` and \`dropWhile()\` arrived in Java 9. They describe a boundary in encounter order. On an unordered source the notion of a first failing record is lost. Keep an ordered source when position matters.

## Emit zero, one or several values

Suppose each valid row needs two labels, one for the warehouse and one for billing. \`map()\` gives you one result per input. \`flatMap()\` can create a small stream per input. Since Java 16, \`mapMulti()\` can pass results straight to a downstream consumer.

~~~unpack
rows.stream().<String>mapMulti((n, send) -> {
rows.stream()|Source|Visit the integers in input order. We will skip damaged records and produce text labels for the rest.
<String>mapMulti|Result type and method|The explicit String tells Java the type of values the callback will emit.
(n, send)|Callback parameters|n is the current amount. Call send.accept() once per output, or never for a rejected input.
~~~

## Run the four views on JDK 17

~~~java
import java.util.*;
import java.util.stream.*;

public class ImportBoundary {
    public static void main(String[] args) throws Exception {
        List<Integer> rows = List.of(4, 7, -1, 9);
        System.out.println(rows.stream().filter(n -> n >= 0).toList());
        System.out.println(rows.stream().takeWhile(n -> n >= 0).toList());
        System.out.println(rows.stream().dropWhile(n -> n >= 0).toList());
        var labels = rows.stream().<String>mapMulti((n, send) -> {
            if (n >= 0) {
                send.accept("W" + n);
                send.accept("B" + n);
            }
        }).toList();
        System.out.println(labels);
        String report = rows.stream().filter(n -> n >= 0)
            .collect(Collectors.teeing(Collectors.counting(),
                Collectors.summingInt(Integer::intValue),
                (count, sum) -> count + " rows, total " + sum));
        System.out.println(report);
    }
}
~~~

~~~output
[4, 7, 9]
[4, 7]
[-1, 9]
[W4, B4, W7, B7, W9, B9]
3 rows, total 20
~~~

The first output rejects one row. The second stops before it. The third includes the failed row so a reviewer can locate it. The fourth emits six labels because three inputs each produce two labels.

\`Collectors.teeing()\` was introduced in Java 12. Each valid value goes to two downstream collectors. One counts rows and one sums amounts. The last lambda receives their finished results. Both collectors see exactly the same filtered input.

## Debug the second report

Save \`var stream = rows.stream()\` and call \`stream.count()\` twice. The second call throws IllegalStateException because the first terminal operation consumed the stream. Build a fresh stream from the list as above, or collect the two summaries during one traversal.

A stream over a file also holds a resource. Reopening it may be expensive or observe changed data. With Java 8 a plain loop can stop at the first error with \`break\` and keep whatever summaries the report needs. State the target JDK before choosing methods in a coding round.`,
};
