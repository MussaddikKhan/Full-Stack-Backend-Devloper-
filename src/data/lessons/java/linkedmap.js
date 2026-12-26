export default {
  topic: "java",
  id: "linkedmap",
  name: "LinkedHashMap & LRU",
  title: "Building a small recent-items cache",
  related: [],
  drills: [
    {
      id: "linkedmap-1",
      section: "LinkedHashMap & LRU",
      title: "Why is the eviction condition greater than two?",
      answer:
        "The hook runs after insertion. At two entries the cache is exactly full and both must stay.",
      followUp: "What would greater than or equal do?",
      reply:
        "It would evict after the second insertion and leave room for only one.",
    },
    {
      id: "linkedmap-2",
      section: "LinkedHashMap & LRU",
      title: "If a report costs 100 MB does this policy cap memory?",
      answer:
        "No. It bounds the entry count. The retained size per value may vary drastically.",
      followUp: "How would you change it?",
      reply:
        "Bound by estimated weight and monitor eviction frequency and retained memory.",
      scenario: true,
    },
    {
      id: "linkedmap-3",
      section: "LinkedHashMap & LRU",
      title: "Does containsKey() refresh access order?",
      answer:
        "No. A successful get participates in access order. A membership check does not refresh it.",
      followUp: "Does iterating values refresh them?",
      reply:
        "Collection view traversal does not count as map access for ordering.",
    },
    {
      id: "linkedmap-4",
      section: "LinkedHashMap & LRU",
      title: "Can I create a detached ordered copy?",
      answer:
        "Construct a new LinkedHashMap from the source. It captures the current encounter order with insertion ordering by default.",
      followUp: "Are report objects cloned?",
      reply: "No. Copying mappings shares key and value references.",
    },
  ],
  check: [
    "With capacity two, put A, put B, get A and put C in access order. Which key leaves?",
    2,
    ["A", "Reading A made it recent."],
    ["C", "C is the newest entry."],
    ["B", "B was untouched after A was read."],
  ],
  body: `A dashboard holds two reports. The user opens A, B, reads A again, then opens C. Should A or B disappear? The answer depends on the meaning of recent.

## Does reading a report change anything?

A cache is a small store for results we want to reuse. Our cache fits only two reports. We have A and B, and someone opens A again. When C arrives, throwing out A would discard the report that was just useful.

~~~unpack
super(4, 0.75f, true);
super|Constructor call|Inside our Cache subclass, pass these settings to the parent LinkedHashMap.
4, 0.75f|Sizing settings|These tune the starting table size and when it grows. The two-report limit is a separate rule.
true|Access order|A successful lookup moves the report to the most recently used end. False would keep insertion order.
~~~

~~~sequence
Add A and B|A → B|A is oldest. Read the order from least to most recently used.
Read A|B → A|The values are the same but their order changed. B is now the oldest by access.
Add C|A → C|Our removeEldestEntry() rule notices the third entry and removes B. LinkedHashMap alone would keep all three.
~~~

## Track two orders

LinkedHashMap combines hash lookup with a chain of entries for iteration. Its default order follows insertion, so reading A leaves A first. In access order, a successful get moves the accessed entry to the newest end. B then becomes the least recently used entry, abbreviated LRU.

## Limit the cache

~~~java
import java.util.*;

public class RecentReports {
    static final class Cache extends LinkedHashMap<String, Integer> {
        Cache() { super(4, 0.75f, true); }
        @Override protected boolean removeEldestEntry(Map.Entry<String, Integer> e) {
            return size() > 2;
        }
    }

    public static void main(String[] args) throws Exception {
        var reports = new Cache();
        reports.put("A", 1);
        reports.put("B", 2);
        System.out.println(reports.keySet());
        reports.get("A");
        System.out.println(reports.keySet());
        reports.put("C", 3);
        System.out.println(reports.keySet());
    }
}
~~~

~~~output
[A, B]
[B, A]
[A, C]
~~~

The program prints the keys in the order it would consider them for removal. After the first two inserts, A is oldest. \`reports.get("A")\` makes A recent even though the program discards its returned value. The next print shows \`[B, A]\`.

Adding C briefly makes three entries. Java consults \`removeEldestEntry()\`. Our rule \`size() > 2\` is now true, so B leaves and \`[A, C]\` remain. The 4 in the constructor was a table sizing hint. It never set this retention limit.

Change the final \`true\` in the parent constructor to \`false\`. Reading A no longer moves it. When C arrives, A is removed and B survives. The same three reports give a different cache based on that one choice.

> Pehle A pada tha, phir B. Jab A dobara use hua, B sabse purana unused entry ban gaya.

## Debug a read that changes the map

Change true to false. Now B survives instead of A. With true restored, iterating keySet() while calling get for each key can change the order and invalidate the iterator. Use entrySet() and read entry.getValue() directly.

This exercise models a local count limit. A production cache may need byte limits, expiry, coordinated loads and metrics. Access-order reads can mutate state, so a shared version needs a concurrency policy.`,
};
