export default {
  topic: "java",
  id: "concurrentmap",
  name: "ConcurrentHashMap",
  title: "Counting requests safely across threads",
  related: [],
  drills: [
    {
      id: "recursive-compute",
      section: "ConcurrentHashMap",
      title:
        "Why avoid updating the map inside its computeIfAbsent() function?",
      answer:
        "Re-entering updates can create recursion, contention or an IllegalStateException for detectable recursive updates.",
      followUp: "How can I coordinate expensive loads?",
      reply:
        "Keep coordination short. Consider storing a future for the load and removing failed entries under a defined retry policy.",
      scenario: true,
    },
    {
      id: "concurrentmap-1",
      section: "ConcurrentHashMap",
      title: "Why reject null values in ConcurrentHashMap?",
      answer:
        "A null result from map.get(key) can unambiguously mean no mapping was observed during the lookup.",
      followUp: "Does absence remain true until my next call?",
      reply:
        "No. Another writer can act immediately. Use putIfAbsent() for an atomic claim.",
    },
    {
      id: "concurrentmap-2",
      section: "ConcurrentHashMap",
      title: "How would you scale a heavily updated metric?",
      answer:
        "Use computeIfAbsent() to install a LongAdder and increment it. Striped counters reduce contention.",
      followUp: "Would you use its sum for an exact credit limit?",
      reply: "No. A sum during concurrent updates is not an atomic snapshot.",
      scenario: true,
    },
    {
      id: "concurrentmap-3",
      section: "ConcurrentHashMap",
      title: "Is iteration a frozen view?",
      answer:
        "No. Its weakly consistent iterator can see some concurrent updates without throwing ConcurrentModificationException.",
      followUp: "When do I get a consistent report?",
      reply:
        "Coordinate writers at a boundary or publish an immutable snapshot.",
    },
    {
      id: "concurrentmap-4",
      section: "ConcurrentHashMap",
      title: "How does replace(key, old, next) prevent a lost update?",
      answer:
        "It writes only if the current value still equals old and returns whether the change succeeded.",
      followUp: "What if the value changed and changed back?",
      reply:
        "Equality cannot detect that history. Include a version when intervening changes matter.",
    },
  ],
  check: [
    "Which operation counts one visit atomically for a key?",
    2,
    ["get then put", "Another writer can interleave."],
    ["containsKey() then put", "The test and write are separate."],
    [
      "merge(key, 1, Integer::sum)",
      "The absent and present cases share one coordinated update.",
    ],
  ],
  body: `The access log shows nine visits to the books page. A dashboard that uses a thread-safe map shows eight. Each counts.get(key) and counts.put(key, value) can be perfectly safe while the final total is still wrong.

## Two visits should move 7 to 9

Two requests read the same count of 7. Each correctly calculates 8. Both save 8. Each individual read and write may be safe, yet one visit disappeared. We have to give the map the **whole update** to perform for a key.

~~~unpack
counts.merge("books", 1, Integer::sum);
counts.merge|Method|On this ConcurrentHashMap the update of one key happens as one atomic operation. A competing update cannot interrupt that decision.
"books", 1|Key and contribution|Record one more visit to the books page. If the page is new, its first count will be 1.
Integer::sum|Function|Add the new visit to the existing number. Keep this function short because another update may have to wait.
~~~

Now one request turns 7 into 8. The other adds one to **8** and stores 9. That protection covers one entry. A transfer between two balances would require a rule covering both entries together.

## Put the decision inside one operation

ConcurrentHashMap coordinates updates and generally permits retrieval without locking the whole table. In modern OpenJDK an empty bin may be installed with a compare-and-set. Contended updates can synchronize around a bin. Old diagrams showing a fixed set of segment locks describe older designs.

Use \`merge()\` for a per-key counter. Keep the function short and free of unrelated changes. A blocking network call inside a mapping function can delay other updates.

## Run two writers

~~~java
import java.util.concurrent.ConcurrentHashMap;

public class RequestCounts {
    public static void main(String[] args) throws Exception {
        var counts = new ConcurrentHashMap<String, Integer>();
        Runnable count = () -> {
            for (int i = 0; i < 1000; i++) {
                counts.merge("books", 1, Integer::sum);
            }
        };
        Thread a = new Thread(count);
        Thread b = new Thread(count);
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println(counts.get("books"));
    }
}
~~~

~~~output
2000
~~~

There are two threads and each executes the loop 1,000 times. The first \`counts.merge()\` creates the books entry with value 1. The remaining 1,999 updates each add one. The complete per-key update is atomic, so the expected count is exactly 2,000.

Why do we need **both** waits? \`a.join()\` tells the main thread that a has finished. It says nothing about b. Only after \`b.join()\` returns as well is the final count ready to read.

Remove the waits in a local copy. You may get a smaller value, null if neither has started updating yet, or even 2,000 by luck. The map can be thread-safe while the report is simply too early. That is a different bug from losing an update.

> Map ke andar list banana safe ho gaya. Us list par do threads ka add abhi bhi alag problem hai.

## Debug a map that still loses values

\`computeIfAbsent(id, k -> new ArrayList<>()).add(x)\` safely installs a list in this map. The later add is an ordinary ArrayList operation. Use a concurrent queue as the value if concurrent appends are required and design separately for deletion of the whole key.

A transfer between two keys needs a wider transaction. Lock the whole rule within one process or use database transactions across servers. Two independent merges cannot prevent readers seeing an intermediate state.`,
};
