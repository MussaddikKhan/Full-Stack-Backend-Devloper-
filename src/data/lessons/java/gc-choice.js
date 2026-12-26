export default {
  topic: "java",
  id: "gc-choice",
  name: "GC algorithms & pauses",
  title: "Why can a 40 ms pause matter more than 2 GB freed?",
  related: [],
  drills: [
    {
      id: "gc-choice-1",
      section: "GC algorithms & pauses",
      title: "Can G1 promise a pause below 10 ms?",
      answer:
        "Its pause target guides how much work to select. A high survival rate or insufficient space can still cause longer pauses.",
      followUp: "What could a very tight target cost?",
      reply:
        "More frequent collections and extra overhead can reduce useful work per second.",
    },
    {
      id: "gc-choice-2",
      section: "GC algorithms & pauses",
      title: "Why can a low-pause collector still produce slow requests?",
      answer:
        "Concurrent collection competes for CPU and needs space. If allocation outruns reclamation, threads may stall waiting for free memory.",
      followUp: "Which graphs belong together?",
      reply:
        "Compare allocation rate, CPU, live heap, stalls and response time over the same interval.",
      scenario: true,
    },
    {
      id: "gc-choice-3",
      section: "GC algorithms & pauses",
      title: "Why group objects by age?",
      answer:
        "Many temporary objects become unreachable quickly. Collecting young areas frequently can recover space without tracing every old object each time.",
      followUp:
        "How does a young collection find old objects that point into it?",
      reply:
        "The collector records relevant reference updates and scans those remembered locations.",
    },
    {
      id: "gc-choice-4",
      section: "GC algorithms & pauses",
      title: "Does concurrent collection eliminate all pauses?",
      answer:
        "Collectors still need coordination points. Concurrent designs move expensive work out of some pauses while adding bookkeeping during execution.",
      followUp: "What is a barrier here?",
      reply:
        "Extra runtime work around a reference read or write that helps the collector track changes or find a moved object.",
    },
    {
      id: "gc-choice-5",
      section: "GC algorithms & pauses",
      title:
        "A daily job finishes faster with Parallel GC. Should checkout use it too?",
      answer:
        "Only after testing checkout under its own traffic. A batch job can benefit from throughput while users experience unacceptable pauses.",
      followUp: "How do I compare fairly?",
      reply:
        "Keep the JDK, resource limits, workload and warm-up comparable. Change one collector choice at a time.",
      scenario: true,
    },
  ],
  check: [
    "Three pauses take 4.5, 40 and 5.5 ms. What is the longest single interruption?",
    2,
    ["50 ms", "That is their sum."],
    ["About 16.7 ms", "That is the average."],
    ["40 ms", "A request can be delayed by the longest individual pause."],
  ],
  body: `A batch importer and a live checkout both handle millions of temporary objects. Finishing the import by dawn matters. A checkout customer cares about the slowest clicks. To choose a garbage collector, first learn what work must happen and when the application has to wait.

## Follow a live object through one collection

The JVM starts at roots such as references used by active threads and fields of live classes. Following references tells it which objects must survive. **Marking** identifies live objects. **Sweeping** makes dead space available. **Compaction** moves survivors together to leave larger free spaces. A copying collector can instead move survivors out of selected areas and reclaim those areas in one go.

~~~sequence
Before|100 MB|Imagine one region containing 20 MB of reachable invoices and 80 MB of unreachable temporary data.
Evacuate|20 MB|Copy the survivors to available space elsewhere. References must still lead to the right objects after movement.
Reuse|80 MB net|The source region is free. Accounting for the copies, the heap has gained about 80 MB of usable space.
~~~

> Das second mein total pause sirf 50 ms tha. Lekin jo request 40 ms ke pause ke shuru mein aayi, uske liye 30 ms ka target pehle hi nikal gaya.

A mostly live region costs more copying for less gain. Moving objects also needs spare space. A collector can struggle even before a heap looks completely full.

## Compare where the work happens

**Parallel** describes several collector threads working together. **Concurrent** means collector work overlaps application work. A collector can use both.
| HotSpot choice | How it works | What to check |
|---|---|---|
| Serial | One GC thread does collection during application pauses | Small heaps and little CPU capacity |
| Parallel | Several workers collect while application threads pause | Batch throughput and longest pause |
| G1 | Tracks regions, marks concurrently and evacuates selected regions during pauses | Pause distribution and space for copies |
| ZGC | Does much of marking and relocation concurrently, using checks on reference accesses | CPU headroom and allocation stalls |
| Shenandoah | Moves live objects concurrently and uses barriers to keep references usable | Available JDK build, memory headroom and pacing |

In G1 a **remembered set** helps find incoming references to a region without scanning the entire heap each time. A write barrier records information when references change. Young collections focus on young regions. After marking, mixed collections can include old regions with promising amounts of reclaimable space.

## Read the numbers before changing flags

~~~unpack
double pause = Double.parseDouble(parts[1]);
double|Primitive|A duration in milliseconds can include a fractional part.
Double.parseDouble|Static method|Convert the numeric text in a sample row into a number.
parts[1]|Second column|This example stores megabytes recovered in the first column and milliseconds paused in the second.
~~~

We have already extracted the two columns from three example events. This small program separates total time from the single worst pause. These are fixed teaching inputs, not measurements of your JVM.

~~~java
public class PauseBudget {
    public static void main(String[] args) throws Exception {
        String[] events = {"512 4.5", "2048 40.0", "100 5.5"};
        int recovered = 0;
        double total = 0, worst = 0;
        for (String row : events) {
            String[] parts = row.split(" ");
            double pause = Double.parseDouble(parts[1]);
            recovered += Integer.parseInt(parts[0]);
            total += pause;
            worst = Math.max(worst, pause);
        }
        System.out.println("Recovered MB " + recovered);
        System.out.println("Total ms " + total);
        System.out.println("Worst ms " + worst);
    }
}
~~~

~~~output
Recovered MB 2660
Total ms 50.0
Worst ms 40.0
~~~

Over a ten-second window 50 ms is only half a percent. But a request that arrives during the 40 ms pause may already miss a 30 ms target. A maximum across three events is not a reliable estimate of a production percentile.

## Collect evidence from your JVM

Run \`java -XX:+UseG1GC -Xlog:gc*:file=gc.log PauseBudget.java\`. Find the collector name, then look for lines marked \`Pause\`. In a line containing \`100M->20M(256M)\` the first two numbers describe heap usage before and after, and the parentheses show capacity. An 80 MB drop on this line does not tell you how long it took. Read the duration separately. A tiny program may finish before a collection occurs.

For a real comparison keep the same memory limit, data and request rate. Warm up first. Record completed requests per second, CPU and the response time that 99 out of 100 requests beat. Compare timestamps before blaming a slow response on GC.`,
};
