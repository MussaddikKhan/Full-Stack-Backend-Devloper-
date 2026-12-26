export default {
  topic: "java",
  id: "treeset",
  name: "TreeSet",
  title: "Finding the nearest available slot",
  related: [],
  drills: [
    {
      id: "treeset-1",
      section: "TreeSet",
      title: "Which method finds the latest slot strictly before noon?",
      answer: "lower(12) excludes noon. floor(12) would allow noon itself.",
      followUp: "What if there is no earlier slot?",
      reply: "These navigation methods return null when no match exists.",
    },
    {
      id: "treeset-2",
      section: "TreeSet",
      title: "Can a range view accept a value outside its range?",
      answer:
        "An add outside the view bounds throws IllegalArgumentException. Add to the full set only if the business rule permits.",
      followUp: "How can I detach the result?",
      reply: "Construct a new TreeSet from the sorted view.",
      scenario: true,
    },
    {
      id: "treeset-3",
      section: "TreeSet",
      title: "Why are two BigDecimals sometimes one tree entry?",
      answer:
        "Natural comparison treats 1.0 and 1.00 as numerically equal. For BigDecimal, equals() checks how many decimal places were stored too. That difference matters when using the values as keys.",
      followUp: "Would a HashSet behave identically?",
      reply:
        "No. Its equality rule can keep both. Define a canonical representation for the domain.",
    },
    {
      id: "treeset-4",
      section: "TreeSet",
      title: "When is sorting a List preferable?",
      answer:
        "For one final report that must retain repeated values, collect all rows then sort once.",
      followUp: "When would a TreeSet earn its cost?",
      reply:
        "When updates and ordered neighbor queries are interleaved and membership must be unique.",
    },
  ],
  check: [
    "With entries 9 and 11, what does higher(11) return?",
    0,
    ["null", "There is no entry strictly above 11."],
    ["11", "Ceiling includes an equal element."],
    ["9", "Lower would return 9."],
  ],
  body: `A clinic has appointments at 9, 11 and 14. A patient asks for the earliest time at or after 10. A hash lookup for 10 only tells us that 10 is missing. We need a neighbor.

## Find the next appointment

The available hours are 9, 11 and 14. You arrive at 10. Returning the closest time could give you 9, an appointment you can no longer attend. You need the first available hour **at or after** your arrival.

~~~unpack
Integer slot = hours.ceiling(10);
Integer slot|Possible result|Store an appointment hour or null if the day has no suitable time left.
hours.ceiling|Method|Find the smallest entry greater than or equal to the requested hour in this sorted set.
10|Search value|The exact hour need not be present. With 9, 11 and 14 stored, this call returns 11.
~~~

At 11, \`hours.ceiling(11)\` still gives 11, while \`hours.higher(11)\` gives 14. At 15 both give null. Unboxing that missing result straight into an \`int\` would crash. Check it before offering the customer a slot.

## Keep values ordered as they arrive

TreeSet is backed by a TreeMap. A balanced search tree compares the target to the current entry, then narrows the search to one side. A red-black tree limits how tall the structure can become, so ordinary add, remove and contains take logarithmic time.

## Ask four precise questions

~~~java
import java.util.*;

public class Appointments {
    public static void main(String[] args) throws Exception {
        NavigableSet<Integer> hours = new TreeSet<>(List.of(14, 9, 11));
        System.out.println(hours.ceiling(10));
        System.out.println(hours.floor(11));
        System.out.println(hours.lower(11));
        System.out.println(hours.higher(11));
        var morning = hours.headSet(12, false);
        morning.remove(9);
        System.out.println(hours);
    }
}
~~~

~~~output
11
11
9
14
[11, 14]
~~~

The first two lines both say 11 for different reasons. \`hours.ceiling(10)\` has to move forward to find 11. \`hours.floor(11)\` can use the exact match. \`hours.lower(11)\` and \`hours.higher(11)\` exclude the match, so they find 9 and 14.

The surprise is the final set. \`hours.headSet(12, false)\` creates a view into the original entries before noon. \`morning.remove(9)\` removes the 9 from that shared data. This leaves 11 and 14 in \`hours\`.

If a screen needs a temporary selection it can edit independently, create \`new TreeSet<>(morning)\`. Remove 9 from that copy and print the original again. All three appointments survive.

> Ceiling mein exact time chalega. Higher ka matlab us time ke strictly baad ka slot chahiye.

## Debug a disappearing appointment

If you order bookings only by hour, two doctors at the same hour compare as zero. The Set sees one position. Include doctor ID as a tie breaker, or use a Map from hour to a collection of bookings. Ensure equality agrees with comparison when you need the ordinary Set contract.

Do not change a sorting field after insertion. The tree will still have the old arrangement. Remove the old entry first and insert an updated immutable value.`,
};
