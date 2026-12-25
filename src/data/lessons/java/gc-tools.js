export default {
  topic: "java",
  id: "gc-tools",
  name: "Heap dumps & GC logs",
  title: "Is this a memory leak or just a busy JVM?",
  related: [],
  drills: [
    {
      id: "gc-g1",
      section: "Heap dumps & GC logs",
      title: "How does G1 choose collection work?",
      answer:
        "It divides the heap into regions. Young collections evacuate young regions. Mixed collections can also include selected old regions that offer useful reclaim potential.",
      followUp: "Is a pause goal a guaranteed maximum?",
      reply:
        "No. It guides heuristics. Measure actual pauses under representative load.",
    },
    {
      id: "gc-tools-1",
      section: "Heap dumps & GC logs",
      title: "How do young and old generations help?",
      answer:
        "Many objects die soon. A generational collector can focus on younger objects more often and promote survivors according to its policy.",
      followUp: "What is a stop-the-world pause?",
      reply:
        "Application threads are paused while the runtime performs work requiring a consistent state.",
    },
    {
      id: "gc-tools-2",
      section: "Heap dumps & GC logs",
      title: "How would you choose a collector?",
      answer:
        "Start with the runtime default and representative latency, throughput and memory measurements. G1 balances pause targets and throughput. Parallel GC favors throughput. Serial can suit small workloads.",
      followUp: "What about ZGC and Shenandoah?",
      reply:
        "They move more work concurrently to pursue short pauses, with resource trade-offs. Check availability on the chosen JDK and measure tail latency.",
      scenario: true,
    },
    {
      id: "gc-tools-3",
      section: "Heap dumps & GC logs",
      title: "Does System.gc fix a leak?",
      answer:
        "No. It requests collection and may be ignored. Reachable objects can survive any number of collections.",
      followUp: "Why avoid calling it after every request?",
      reply:
        "It can cause extra collection work and latency without changing what is reachable.",
    },
    {
      id: "gc-tools-4",
      section: "Heap dumps & GC logs",
      title: "How does metaspace differ from PermGen?",
      answer:
        "Modern HotSpot uses native metaspace for class metadata. PermGen was removed in Java 8.",
      followUp: "Why might restarting a plugin repeatedly exhaust it?",
      reply: "A retained loader can keep all the classes it defined alive.",
    },
    {
      id: "gc-tools-5",
      section: "Heap dumps & GC logs",
      title: "Why avoid finalize for closing connections?",
      answer:
        "Finalization is unpredictable and deprecated for removal in recent JDKs. It may never run before termination.",
      followUp: "What is the normal alternative?",
      reply:
        "Define ownership and use try-with-resources for a closeable resource.",
    },
  ],
  check: [
    "Comparable live object counts rise after repeated batches. What should you inspect next?",
    2,
    [
      "Only the highest allocation rate",
      "Temporary objects can have high allocation rates without leaking.",
    ],
    ["The source file length", "It says little about retained objects."],
    [
      "Paths from roots to retained objects",
      "The paths identify which owner keeps the data alive.",
    ],
  ],
  body: `A server allocates thousands of objects per second. Its memory chart looks like a saw. Before increasing the heap, compare how much data survives similar collection cycles under comparable traffic.

## Distinguish allocation from retention

A temporary request can create many objects that die quickly. A leak keeps objects reachable long after the program needs them. Follow references from roots such as live thread stacks and static fields of live classes. A cycle of objects with no path from a root can still be collected.

Strong references normally keep an object alive. A weak reference allows collection once stronger paths disappear. Soft references are sensitive to memory pressure. Phantom references with a reference queue can help observe reclamation eligibility. None supplies a reliable resource-closing schedule.

## Reproduce retention with a bounded example

~~~java
import java.util.*;

public class CacheGrowth {
    public static void main(String[] args) throws Exception {
        var requests = new ArrayList<byte[]>();
        for (int batch = 1; batch <= 3; batch++) {
            for (int i = 0; i < 100; i++) requests.add(new byte[1024]);
            System.out.println(requests.size() * 1024);
        }
        requests.clear();
        System.out.println(requests.size());
    }
}
~~~

~~~output
102400
204800
307200
0
~~~

The program reports the known byte payload reachable through this list, excluding headers and other memory. Move clear inside the loop after printing. The peak now stays at one batch. This demonstrates a change in retention without depending on when GC runs.

> Memory peak dekh ke leak decide mat karo. Same workload ke baad baar-baar dekho ki kaunse objects abhi bhi reachable hain aur kisne unko pakad rakha hai.

## Collect useful evidence

Run these commands on a local Java process you own with a full JDK. Replace PID with the process ID from the first command. The short example finishes quickly, so use a longer-running lab service or pause at a breakpoint.

~~~bash
jcmd -l
jcmd PID GC.heap_info
jcmd PID GC.class_histogram
jcmd PID GC.heap_dump local-lab.hprof
~~~

Compare histograms after equivalent workloads. A growing count identifies a candidate class. In a heap analyzer, inspect paths to GC roots and the dominator tree. An object dominates other objects when every root path to them passes through it. Its retained size estimates the memory that would become collectible if it disappeared.

Heap dumps can pause processes, consume substantial disk space and contain secrets. Use sanitized local data. For trends, try \`java -Xlog:gc* CacheGrowth.java\` or a Java Flight Recorder recording of a representative longer workload.

## Read the resource named in the error

| Symptom | First check |
|---|---|
| Java heap space | Live objects after GC, oversized allocations and heap limit |
| Metaspace | Class counts and retained class loaders |
| Direct buffer memory | Native buffer allocation and lifecycle |
| Unable to create native thread | Thread count, process limits and native memory |
| StackOverflowError | Repeating frames and recursion depth |

\`-Xms\` controls initial heap sizing, \`-Xmx\` limits heap and \`-Xss\` affects platform thread stack size. Native memory and other areas also count against a container limit. Changing Xmx cannot repair unbounded recursion.`,
};
