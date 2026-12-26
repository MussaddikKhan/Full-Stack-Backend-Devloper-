export default {
  topic: "java",
  id: "reconcile",
  name: "Stream coding · duplicates",
  title: "Turn repeated payment events into one accurate report",
  related: [],
  drills: [
    {
      id: "reconcile-1",
      section: "Stream coding · duplicates",
      title:
        "Why did Collectors.toMap() throw IllegalStateException on valid input?",
      answer:
        "The two-argument form expects unique keys. Even two identical values can collide on the same key. Decide whether to reject, combine or keep the duplicate.",
      followUp: "Can I always keep the last item?",
      reply:
        "Only if order is meaningful and later items really supersede earlier ones. Delivery order may differ from business time.",
      scenario: true,
    },
    {
      id: "reconcile-2",
      section: "Stream coding · duplicates",
      title: "How would you count each word while keeping the input order?",
      answer:
        "Group by the normalized word in a LinkedHashMap and use counting() downstream. The stored values are Long counts.",
      followUp: "Why choose Locale.ROOT here?",
      reply:
        "Machine identifiers should not silently follow a server’s regional case rules. For natural-language words choose the intended language explicitly.",
      code: "Map<String, Long> counts = words.stream()\n    .map(w -> w.trim().toLowerCase(Locale.ROOT))\n    .filter(w -> !w.isEmpty())\n    .collect(Collectors.groupingBy(w -> w,\n        LinkedHashMap::new, Collectors.counting()));",
    },
    {
      id: "reconcile-3",
      section: "Stream coding · duplicates",
      title: "How would you return the first non-repeating word in Java 8?",
      answer:
        "First collect counts in encounter order. Scan that ordered map for the first entry whose count is one and return its key as an Optional.",
      followUp: "Can you stop at the first word seen once?",
      reply:
        "A later occurrence could make it a duplicate. The count must cover the whole input before giving a final answer.",
      code: "Optional<String> first = counts.entrySet().stream()\n    .filter(e -> e.getValue() == 1L)\n    .map(Map.Entry::getKey).findFirst();",
      scenario: true,
    },
    {
      id: "reconcile-4",
      section: "Stream coding · duplicates",
      title: "How does groupingBy() differ from toMap() on repeated keys?",
      answer:
        "Grouping collects several entries under a classifier, optionally reducing them downstream. A toMap collector needs a single value for each key and must resolve collisions.",
      followUp: "Do I have to create a list for each group?",
      reply:
        "No. counting(), summingLong() and other downstream collectors can keep just the required summary.",
    },
    {
      id: "reconcile-5",
      section: "Stream coding · duplicates",
      title:
        "Two providers both use payment ID 42. How do you prevent data loss?",
      answer:
        "Use a key that includes the provider identity and its payment ID. Two providers may have independent numbering systems.",
      followUp: "Why avoid joining fields with an arbitrary separator?",
      reply:
        "The separator could occur inside a field. A value class with equality over both fields makes the boundary unambiguous.",
      scenario: true,
    },
  ],
  check: [
    "What should the report show for A=100, A=100, B=100 under our provider contract?",
    1,
    ["100", "Two different payments can have the same amount."],
    ["200", "There are two different IDs and the repeated A agrees."],
    ["300", "This counts each delivery as a separate payment."],
  ],
  body: `The bank sends payment A twice and payment B once. Both are for ₹100. Summing all messages produces ₹300. Removing duplicate amounts gives ₹100. Why are both answers wrong?

## Find the key that means “same payment”

An event ID identifies the payment. Amounts can be equal even when two different people bought the same thing. Assume every event in this exercise describes a successful charge in the same currency. The provider promises that repeated delivery of the same ID has the same amount.

~~~sequence
A arrives|A → 100|Store 100 under A. This is one payment.
A repeats|A → 100|The ID is known and the amounts agree. Keep the original amount without adding another payment.
B arrives|A, B → 200|B has its own ID. Equal amounts do not make these the same purchase.
~~~

> Do customers ne ₹100 diye, toh total ₹200 hai. Ek payment ka message do baar aaya, toh total ₹100 hi hai. Farq amount dekh kar nahi, payment ID dekh kar pata chalta hai.

## Give the collector a collision rule

~~~unpack
Collectors.toMap(e -> e.id, e -> e.amount, PaidOnce::same)
Collectors.toMap|Static factory|Build instructions for collecting stream elements into a map.
e -> e.id, e -> e.amount|Key and value|The first lambda answers which payment. The second answers how much.
PaidOnce::same|Merge function|If a key repeats, Java hands our method the previous and incoming amounts. Its answer becomes the stored value.
~~~

The three-argument form is enough if the report needs no particular order. The program adds a fourth argument to keep arrival order visible. All calls here work on Java 8.

## Reproduce a contradictory event

~~~java
import java.util.*;
import java.util.stream.*;

public class PaidOnce {
    static class Event {
        final String id;
        final long amount;
        Event(String id, long amount) {
            this.id = id;
            this.amount = amount;
        }
    }
    static long same(long old, long incoming) {
        if (old != incoming) throw new IllegalArgumentException("conflict");
        return old;
    }
    static Map<String, Long> index(List<Event> events) {
        return events.stream().collect(Collectors.toMap(
            e -> e.id, e -> e.amount, PaidOnce::same, LinkedHashMap::new));
    }

    public static void main(String[] args) throws Exception {
        Event a = new Event("A", 100);
        Map<String, Long> paid = index(Arrays.asList(a, a, new Event("B", 100)));
        System.out.println(paid);
        System.out.println(paid.values().stream().reduce(0L, Math::addExact));
        try {
            index(Arrays.asList(a, new Event("A", 110)));
        } catch (IllegalArgumentException ex) {
            System.out.println(ex.getMessage());
        }
    }
}
~~~

~~~output
{A=100, B=100}
200
conflict
~~~

On the second A the merge function receives 100 and 100. It returns one 100. For B there is no merge. The map therefore contains two amounts. The reduction starts at zero and adds each amount, reporting an overflow if the sum cannot fit in a long.

The last call receives 100 and 110 for A. Picking the latest would quietly rewrite the ledger. We reject the inconsistent input. In a real import keep the conflicting ID and source location in a separate review queue, without logging sensitive payment data.

## A follow-up with a different rule

Suppose the screen wants repeated **IDs** in first-seen order. We need to count deliveries, including the repeats we previously collapsed.

~~~java
Map<String, Long> counts = events.stream().collect(
    Collectors.groupingBy(e -> e.id, LinkedHashMap::new,
                          Collectors.counting()));
List<String> repeats = counts.entrySet().stream()
    .filter(entry -> entry.getValue() > 1)
    .map(Map.Entry::getKey)
    .collect(Collectors.toList());
~~~

For A, B, B, A this returns A then B. The first duplicate **encountered** was B. That is another possible requirement. Walk the input with a set and stop on the first failed insertion for that version.

The in-memory map protects one batch. Two servers or a restarted import need a durable uniqueness rule, often provider plus event ID. Commit the deduplication record and the financial effect together.`,
};
