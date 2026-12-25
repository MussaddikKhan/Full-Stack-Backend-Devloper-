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
      title: "Does containsKey refresh access order?",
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

The third constructor argument selects access order. Four is an initial capacity hint. The eviction limit comes from the override. After adding C there are briefly three entries, so the eldest B leaves.

> Pehle A pada tha, phir B. Jab A dobara use hua, B sabse purana unused entry ban gaya.

## Debug a read that changes the map

Change true to false. Now B survives instead of A. With true restored, iterating keySet while calling get for each key can change the order and invalidate the iterator. Use entrySet and read entry.getValue directly.

This exercise models a local count limit. A production cache may need byte limits, expiry, coordinated loads and metrics. Access-order reads can mutate state, so a shared version needs a concurrency policy.`,
};
