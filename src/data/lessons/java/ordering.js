export default {
  topic: "java",
  id: "ordering",
  name: "Comparable & Comparator",
  title: "Sorting without dropping tied records",
  related: [],
  drills: [
    {
      id: "ordering-1",
      section: "Comparable & Comparator",
      title: "Can I sort the same objects two ways?",
      answer:
        "Yes. Keep a natural order only when it makes sense, then supply separate comparators for score or name.",
      followUp: "How do I sort strings ignoring case?",
      reply:
        "Use String.CASE_INSENSITIVE_ORDER where that policy fits. For language-specific rules consider Collator.",
    },
    {
      id: "ordering-2",
      section: "Comparable & Comparator",
      title: "Where do missing scores go?",
      answer:
        "Use Comparator.nullsLast around the score comparator for nullable scores. Explicitly define how an absent row differs from an absent score.",
      followUp: "What if I reverse the whole comparator?",
      reply:
        "It also reverses the null placement. Reverse the value comparison first.",
      scenario: true,
    },
    {
      id: "ordering-3",
      section: "Comparable & Comparator",
      title: "Why prefer comparingInt over comparing for an int getter?",
      answer:
        "It compares primitive int keys and can avoid boxing them into Integer objects.",
      followUp: "Does that fix ties?",
      reply: "No. Add thenComparing for a secondary rule.",
    },
    {
      id: "ordering-4",
      section: "Comparable & Comparator",
      title: "Can I binary search immediately after sorting descending?",
      answer:
        "Only with the compatible descending comparison. Searching with natural ascending order violates the precondition.",
      followUp: "What does a negative result encode?",
      reply: "The insertion position is minus the result minus one.",
      scenario: true,
    },
  ],
  check: [
    "Which operation can treat different IDs with equal scores as one item?",
    0,
    [
      "TreeSet with a score-only comparator",
      "A comparison of zero signals an existing entry.",
    ],
    ["List.sort", "Stable sorting keeps all elements."],
    ["ArrayList.add", "A list accepts duplicate values."],
  ],
  body: `Two candidates both score 90. A sorted report shows both, but a TreeSet shows only one. The same comparison rule is doing two different jobs.

## Define what a tie means

Comparable defines a type’s natural order through \`compareTo\`. Comparator supplies a separate rule for one use case. A negative result means the first argument belongs earlier, zero means the values tie under this rule, and a positive result means it belongs later.

For a ranking, compare scores from high to low. If scores tie, compare the permanent candidate ID from low to high. Applying reversed to the complete chain would reverse the ID order too.

## Watch the tie disappear

~~~java
import java.util.*;

public class Rankings {
    record Entry(String id, int score) {}

    public static void main(String[] args) throws Exception {
        var rows = new ArrayList<>(List.of(
            new Entry("B", 90), new Entry("A", 90), new Entry("C", 75)));
        Comparator<Entry> score = Comparator.comparingInt(Entry::score).reversed();
        var tied = new TreeSet<>(score);
        tied.addAll(rows);
        System.out.println(tied.size());
        rows.sort(score.thenComparing(Entry::id));
        System.out.println(rows.stream().map(Entry::id).toList());
    }
}
~~~

~~~output
2
[A, B, C]
~~~

The TreeSet finds zero when comparing A with B so it does not insert A. The original list still contains three rows. The final sort uses the ID tie breaker to put A first. Sorting a List is stable, so sorting on score alone would keep B before A.

> Score barabar hai, student alag hai. TreeSet ko doosra student bhi rakhna hai to score ke baad ID compare karo.

## Debug a comparator contract violation

Replace \`Integer.compare(a, b)\` with \`a - b\` on paper. For the smallest int and a positive one the subtraction wraps to a positive result. That reverses the order. Use compare methods and test extreme values, equal scores and three-way chains.

If A comes before B and B before C, A must come before C. Test both argument orders too. Broken ordering can cause incorrect results and sometimes an IllegalArgumentException during sorting.`,
};
