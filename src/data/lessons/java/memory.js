export default {
  topic: "java",
  id: "memory",
  name: "JVM memory & GC",
  title: "Where objects live and why memory fills up",
  related: ["heap", "leak", "gc"],
  drills: [
    {
      id: "runtime-memory",
      section: "JVM memory & GC",
      title: "How can I estimate occupied heap from Java code?",
      answer:
        "Runtime.getRuntime().totalMemory() minus freeMemory() estimates occupied committed heap. maxMemory() gives a heap limit estimate.",
      followUp: "Is this the whole process footprint?",
      reply:
        "No. Native buffers, thread stacks, metaspace and code cache also consume memory.",
    },
    {
      id: "escape-analysis",
      section: "JVM memory & GC",
      title: "What is escape analysis?",
      answer:
        "A compiler can reason about whether an object is observable outside a scope or thread. It may eliminate allocations through scalar replacement or remove unnecessary locking.",
      followUp: "Does every local object live on the stack?",
      reply:
        "No. A local reference and the runtime representation of its object are different things. Optimizations depend on the implementation.",
    },
    {
      id: "memory-1",
      section: "JVM memory & GC",
      title: "What does System.gc() guarantee?",
      answer:
        "It requests garbage collection. It does not guarantee immediate reclamation of specific objects or a particular memory footprint.",
      followUp: "How should a file handle be released?",
      reply:
        "Close it deterministically. Use try-with-resources rather than waiting for memory reclamation.",
    },
    {
      id: "memory-2",
      section: "JVM memory & GC",
      title: "What is Metaspace in HotSpot?",
      answer:
        "Native memory used for class metadata. Its growth can be related to loading many classes or retaining obsolete class loaders.",
      followUp: "Why might repeated redeployments increase it?",
      reply:
        "A live thread or global reference can keep an old loader reachable, preventing its classes from unloading.",
    },
    {
      id: "memory-3",
      section: "JVM memory & GC",
      scenario: true,
      title:
        "Why does setting one variable to null fail to release a large array?",
      answer:
        "Other references may still reach it. Even when unreachable, reclamation happens later at the collector’s discretion.",
      followUp: "What evidence would you seek?",
      reply:
        "Inspect references from live roots and retained sizes. A chart of total allocation alone cannot identify the owner.",
    },
    {
      id: "memory-4",
      section: "JVM memory & GC",
      title: "How do strong and weak references differ?",
      answer:
        "An ordinary strong reference keeps its target reachable. A weak reference alone allows collection when no stronger path keeps the target alive.",
      followUp:
        "Would you store an essential unpaid order behind a weak reference?",
      reply:
        "No. Business data needs durable storage and explicit retention. Weak references cannot promise a lifetime.",
    },
  ],
  body: `A library API handles the same number of requests every hour, yet its memory usage keeps climbing. Restarting fixes it for a while. To find the cause, separate the objects you still need from the objects your program accidentally keeps alive.

## Why the method ended but the data stayed

A request fetches a book cover. Its method finishes and the next request begins. You might expect the cover to disappear from memory. But suppose the method also put it in a shared cache, a table of results kept for reuse.

~~~unpack
cache.put(i, new byte[1024]);
cache.put|Method|Save a key and a value in a table that other calls can still reach.
i|Key|A different ID for each item. Reusing the same key would replace that entry instead of adding a new one.
new byte[1024]|Allocation|Create an array with 1,024 bytes of data, plus the JVM’s own information about the array.
~~~

~~~sequence
Method runs|Two paths|A local variable and a long-lived cache can both refer to the same array.
Method ends|One path|The local variable goes away. The cache still points to the array, so Java must keep it alive.
Entry removed|No path|If there are no other live references, the collector may reclaim the array later. Removal does not schedule an immediate collection.
~~~

## Frames and shared objects

When a thread calls a method, the JVM creates a logical frame for that call. It holds local values and bookkeeping for returning to the caller. Nested calls form that thread’s stack. The heap is where objects and arrays are generally allocated. Different threads can hold references to the same heap object.

~~~java
static List<String> load() {
    List<String> titles = new ArrayList<>();
    titles.add("Java");
    return titles;
}
~~~

When load returns, its frame disappears. The list survives if the caller retains the returned reference. The lifetime of the local variable and the lifetime of the object are different. A JVM may optimize away some allocations, but this model lets you reason about references correctly.

## Reachability decides eligibility

Garbage collection begins from live roots such as active thread references and references through loaded classes. Follow their references like links in a diagram. Objects that can still be reached must generally stay available. Unreachable cycles can be collected even if their objects refer to each other.

~~~flow
Class|ReportStore|A long-lived class holds a static field called reports.
Map|reports|Every request inserts a new entry under a unique report ID.
Entry|Report 42|The key and value are still reachable from the map, even after the request ends.
Payload|2 MB of data|The collector must keep the referenced byte array. Remove obsolete entries to break this path.
~~~

If one report retains 2 MB and 1,000 reports remain, roughly 2 GB of payload stays live before counting map overhead. A larger heap buys time but leaves the growth rate unchanged.

## What the collector costs

Many objects die quickly. Generational collectors exploit this by treating recently allocated objects differently from long-lived survivors. Some phases may pause application threads. Other work can run concurrently. A burst of allocations can increase collection frequency even when nothing leaks.

A graph that rises and falls is normal. Look at **how low it falls after comparable collections**. A rising floor under stable load suggests increasing retained data. A flat floor with frequent pauses suggests investigating allocation rate, heap sizing and collector behavior.

## Investigate before tuning

Compare two runs with the same traffic. Capture heap metrics, pause times and request latency. Inspect a protected heap dump for large retained groups and paths to roots. Dumps may include sensitive values. Then bound the report cache by size and lifetime and repeat the run.

> GC ko kaise pata chalega ki report kal se bekaar hai? Jab tak map usko pakad ke rakhta hai, woh reachable hai.

Deep recursion creates a different problem. A recursive call with no terminating condition consumes stack frames until StackOverflowError. Increasing the heap cannot repair a missing base case. Diagnose the exhausted resource first.

## Find the reference that keeps data alive

Before looking at a heap dump, count objects reachable through one known owner. A map that grows on every request often explains why collections free less and less memory.

~~~java
import java.util.*;

public class CacheRetention {
    static final Map<Integer, byte[]> cache = new HashMap<>();

    public static void main(String[] args) throws Exception {
        for (int i = 0; i < 100; i++) {
            cache.put(i, new byte[1024]);
        }
        System.out.println(cache.size());
        cache.keySet().removeIf(id -> id < 90);
        System.out.println(cache.size());
    }
}
~~~

~~~output
100
10
~~~

The first loop inserts keys 0 through 99. That makes 100 entries. \`cache.keySet()\` exposes the map’s own keys. Calling \`removeIf(id -> id < 90)\` on that view deletes the corresponding entries from the map. Keys 90 through 99 survive, so the final size is 10.

We can now account for ten arrays, or 10,240 bytes of payload, through the cache. If nothing else refers to the other 90 arrays, Java may reclaim them. There are two separate delays. The collector chooses when to run, and the JVM can keep freed space for future allocations.

A dashboard that still shows the same process memory immediately after cleanup does not prove the objects are still alive. Check what remains reachable after comparable collections.`,
};
