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
      title: "Why avoid updating the map inside its computeIfAbsent function?",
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
        "A null get result can unambiguously mean no mapping was observed during the lookup.",
      followUp: "Does absence remain true until my next call?",
      reply:
        "No. Another writer can act immediately. Use putIfAbsent for an atomic claim.",
    },
    {
      id: "concurrentmap-2",
      section: "ConcurrentHashMap",
      title: "How would you scale a heavily updated metric?",
      answer:
        "Use computeIfAbsent to install a LongAdder and increment it. Striped counters reduce contention.",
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
    ["containsKey then put", "The test and write are separate."],
    [
      "merge(key, 1, Integer::sum)",
      "The absent and present cases share one coordinated update.",
    ],
  ],
  body: `Two requests read the counter 7. Both calculate 8. Both store 8. Each get and put can be perfectly safe while the final total is still wrong.

## Put the decision inside one operation

ConcurrentHashMap coordinates updates and generally permits retrieval without locking the whole table. In modern OpenJDK an empty bin may be installed with a compare-and-set. Contended updates can synchronize around a bin. Old diagrams showing a fixed set of segment locks describe older designs.

Use \`merge\` for a per-key counter. Keep the function short and free of unrelated changes. A blocking network call inside a mapping function can delay other updates.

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

The first write installs 1. Each later merge adds one atomically for this key. Joining both writers lets the final read observe their completed work. Separate getOrDefault and put calls reopen the race. One lucky run with 2000 cannot prove the unsafe version correct.

> Map ke andar list banana safe ho gaya. Us list par do threads ka add abhi bhi alag problem hai.

## Debug a map that still loses values

\`computeIfAbsent(id, k -> new ArrayList<>()).add(x)\` safely installs a list in this map. The later add is an ordinary ArrayList operation. Use a concurrent queue as the value if concurrent appends are required and design separately for deletion of the whole key.

A transfer between two keys needs a wider transaction. Lock the whole rule within one process or use database transactions across servers. Two independent merges cannot prevent readers seeing an intermediate state.`,
};
