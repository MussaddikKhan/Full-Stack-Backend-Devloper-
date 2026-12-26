export default {
  topic: "java",
  id: "custom-collector",
  name: "Custom collectors",
  title: "Build an average that survives a parallel stream",
  related: [],
  drills: [
    {
      id: "custom-collector-1",
      section: "Custom collectors",
      title: "How do reduce() and collect() differ for mutable results?",
      answer:
        "A collect operation can supply fresh working containers for independent partitions. A reduce operation expects an identity and combination rules. Mutating one shared identity breaks those rules.",
      followUp: "What would you use to build a mutable list?",
      reply:
        "Use Collectors.toCollection(ArrayList::new). Each partition can build its own list before combination.",
    },
    {
      id: "custom-collector-2",
      section: "Custom collectors",
      title:
        "Why does a collector work sequentially and fail only in production?",
      answer:
        "A sequential run may never invoke the combiner. Reproduce the production split by creating two unequal partial summaries and merging them explicitly.",
      followUp: "What input catches an average-of-averages bug?",
      reply:
        "One reading of 100 and three readings of 10. Equal sized groups would hide this bug.",
      scenario: true,
    },
    {
      id: "custom-collector-3",
      section: "Custom collectors",
      title: "Can Stats declare IDENTITY_FINISH?",
      answer:
        "No. The working value is Stats and the result is OptionalDouble. The conversion performed by finish() matters.",
      followUp: "What could happen if I lie about the characteristic?",
      reply:
        "The framework may skip the finisher. The caller could receive an incompatible object and encounter a cast failure.",
    },
    {
      id: "custom-collector-4",
      section: "Custom collectors",
      title:
        "Would AtomicLong fields make this collector CONCURRENT automatically?",
      answer:
        "No. You must verify all shared mutations and the contract for reading a complete result. Two atomic fields alone do not make a combined snapshot atomic.",
      followUp: "What is the simpler choice here?",
      reply:
        "Use a separate mutable summary per partition with a correct combiner. Measure before introducing shared counters.",
      scenario: true,
    },
    {
      id: "custom-collector-5",
      section: "Custom collectors",
      title: "Why return OptionalDouble.empty() for no samples?",
      answer:
        "Zero milliseconds is a real possible measurement. Reporting an empty set as zero can make a broken monitoring pipeline appear healthy.",
      followUp: "What if the dashboard requires a number?",
      reply:
        "Define the fallback in the display layer and label missing data so analysts can distinguish it from a real zero.",
    },
  ],
  check: [
    "Which pair should two workers send to compute one average across unequal groups?",
    2,
    ["Each average alone", "You lose the number of observations behind it."],
    ["Only each maximum", "The maximum cannot describe the sum."],
    [
      "Each sum and count",
      "Add corresponding values and divide once after combining.",
    ],
  ],
  body: `Two teams report average response times. Team A measured one request at 100 ms. Team B measured three at 10 ms each. The average of 100 and 10 is 55. The real average across all four requests is 32.5 ms. The bug happened when the teams threw away their counts.

## Keep enough information to merge

Start with a running sum and a count. Every new measurement increases the count by one. A worker finishing early can hand its pair of numbers to another worker. Only the last step divides.

~~~sequence
Worker A|100 / 1|One request contributed 100. Keep both numbers without dividing.
Worker B|30 / 3|Three requests contributed 10 each. We need to know that there were three of them.
Combine|130 / 4|Add sums and add counts. Only then divide to obtain 32.5 milliseconds.
~~~

> Ek team ne ek request dekhi aur doosri ne teen. Dono averages ko barabar weight dene se pehli request ka asar zyada ho jayega. Total aur count ko alag rakho.

## Translate the four jobs into Java

~~~unpack
Collector.of(Stats::new, Stats::add, Stats::merge, Stats::finish)
Collector.of|Static factory|Build a recipe that the collect() operation knows how to execute.
Stats::new, Stats::add|Supplier and accumulator|Create a fresh empty Stats for a partition. Feed one Integer at a time into its add() method.
Stats::merge, Stats::finish|Combiner and finisher|Join two partial summaries, then convert the final Stats into a single answer.
~~~

In \`Collector<Integer, Stats, OptionalDouble>\` the three types name the incoming items, the mutable working state and the final result. OptionalDouble lets an empty sample mean “no measurement” instead of pretending the service is instantaneous.

## Run both paths on Java 8

~~~java
import java.util.*;
import java.util.stream.*;

public class MeanLatency {
    static class Stats {
        long sum;
        long count;
        void add(int ms) { sum += ms; count++; }
        Stats merge(Stats other) {
            sum += other.sum;
            count += other.count;
            return this;
        }
        OptionalDouble finish() {
            return count == 0 ? OptionalDouble.empty()
                : OptionalDouble.of((double) sum / count);
        }
    }

    public static void main(String[] args) throws Exception {
        Collector<Integer, Stats, OptionalDouble> mean =
            Collector.of(Stats::new, Stats::add, Stats::merge, Stats::finish);
        List<Integer> sample = Arrays.asList(100, 10, 10, 10);
        System.out.println(sample.stream().collect(mean).getAsDouble());
        System.out.println(sample.parallelStream().collect(mean).getAsDouble());
        System.out.println(Stream.<Integer>empty().collect(mean).isPresent());
    }
}
~~~

~~~output
32.5
32.5
false
~~~

The cast to double takes place before division. Remove it and the two averages become 32.0. Comparing sequential and parallel output alone would miss the mistake. Always include a hand-calculated expected result.

To test the combiner directly, create two Stats objects. Add 100 to one and the three tens to the other. Call \`left.merge(right).finish()\`. A collector must work whether the stream splits into two groups, ten groups or none.

## Why there is no synchronized block

We never mark this collector CONCURRENT. The stream framework can keep each mutable container confined to one task until it is ready to combine. \`Stats::new\` gives each partition its own state. Returning a shared Stats from the supplier would break that protection.

Combining a summary with an empty summary must leave its meaning unchanged. Combining A with B first or B with C first must produce an equivalent result. These two rules, identity and associativity, allow different split shapes. Here we assume the sums fit in long.

For an ordinary average, prefer \`sample.stream().mapToInt(Integer::intValue).average()\`. Write a custom collector when the result needs additional rules, for example keeping both a count of rejected measurements and an average of accepted ones.`,
};
