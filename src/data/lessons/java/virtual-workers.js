export default {
  topic: "java",
  id: "virtual-workers",
  name: "Virtual threads",
  title: "Serving more waiting requests on Java 21",
  related: [],
  drills: [
    {
      id: "virtual-workers-1",
      section: "Virtual threads",
      title: "When are virtual threads a poor optimization?",
      answer:
        "For a CPU-bound calculation, extra waiting capacity cannot create additional cores. Measure computation and parallelism before changing the thread model.",
      followUp: "What metric might improve for an I/O workload?",
      reply:
        "Throughput under high concurrency can improve while individual dependency latency stays similar.",
    },
    {
      id: "virtual-workers-2",
      section: "Virtual threads",
      title: "Can a million virtual threads cause a problem?",
      answer:
        "Yes. Outstanding work still holds objects, connections and buffers. Large per-thread values and unlimited queues can exhaust memory.",
      followUp: "How should admission be controlled?",
      reply:
        "Set bounds at the request and dependency boundaries, with timeouts and useful overload responses.",
      scenario: true,
    },
    {
      id: "virtual-workers-3",
      section: "Virtual threads",
      title: "Does switching to virtual threads remove data races?",
      answer:
        "No. Multiple tasks can still read and modify the same object concurrently.",
      followUp: "What stays the same?",
      reply:
        "Visibility rules, atomicity requirements and the need to protect shared invariants.",
    },
    {
      id: "virtual-workers-4",
      section: "Virtual threads",
      title: "How does a structured task scope differ from unrelated futures?",
      answer:
        "A scope represents related child lifetimes and can coordinate joining and cancellation according to a policy.",
      followUp: "Does cancellation undo a completed remote write?",
      reply:
        "No. Use explicit idempotency or compensation for external effects.",
    },
  ],
  check: [
    "After switching to virtual threads, the database still supports ten connections. What limit matters?",
    1,
    [
      "The number of CPU instructions per request alone",
      "The database is an independent bottleneck.",
    ],
    [
      "The database’s actual concurrent capacity",
      "Keep a connection or permit limit and bound waiting.",
    ],
    [
      "No limit is needed",
      "Virtual threads do not make database resources unlimited.",
    ],
  ],
  body: `An endpoint spends 5 ms calculating a result and 200 ms waiting for another service. Extra CPU cores help little during the wait. The question is how many waiting requests can be supported without consuming too many operating-system threads.

## Which part is expensive?

A request spends 5 milliseconds computing and 200 milliseconds waiting for another service. With hundreds of requests, keeping a separate operating-system thread occupied for each wait can cost memory. Java 21 virtual threads can let many waiting tasks share fewer operating-system threads.

~~~unpack
var permits = new Semaphore(1);
permits|Shared variable|All callers must ask this same object for permission to use the downstream service.
Semaphore|Class|A counter of available permissions. acquire() takes one or waits, and release() returns one.
1|Limit|Only one caller should enter the protected operation at a time, however many tasks are ready to run.
~~~

~~~sequence
Request A|Takes permit|A begins the service call. The permit count drops from one to zero.
Request B|Waits|B cannot enter the service yet. A virtual thread can often give its underlying worker back while waiting.
A finishes|B enters|A returns the permit in a finally block. B can now take it. The service limit stayed the same.
~~~

The downloadable program uses a regular pool so you can test the limit on JDK 17. On JDK 21 you can change the executor and observe that the same limit still holds.

## Identify the scarce resource

A platform thread normally occupies an operating-system thread. The JVM schedules many virtual threads onto a smaller number of platform threads called carriers. During many supported blocking operations a virtual thread can unmount so its carrier can run other work.

That can improve throughput for many waiting tasks. It cannot make a remote server answer faster or allow a database with ten connections to serve a thousand queries simultaneously. Limit the resource being protected directly.

## Start with a Java 17 baseline

~~~java
import java.util.concurrent.*;

public class WorkerBudget {
    static int fetch(Semaphore permits, int id) throws InterruptedException {
        permits.acquire();
        try {
            return id * 10;
        } finally {
            permits.release();
        }
    }

    public static void main(String[] args) throws Exception {
        var permits = new Semaphore(1);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            var first = pool.submit(() -> fetch(permits, 1));
            var second = pool.submit(() -> fetch(permits, 2));
            System.out.println(first.get() + second.get());
            System.out.println(permits.availablePermits());
        } finally {
            pool.shutdown();
        }
    }
}
~~~

~~~output
30
1
~~~

Both tasks can be submitted immediately. The first successful \`permits.acquire()\` takes the only permit. The other caller must wait until \`finally\` releases it. The program prints the sum of 1 × 10 and 2 × 10. Either task can enter first and the answer will still be 30.

Each \`get()\` waits for the corresponding task to finish. By the time we print \`permits.availablePermits()\` both releases have run, so the last line is 1. This is a cleanup check. The two result lines alone do not tell us which task ran first or how much time was spent waiting.

To observe the limit directly, log the task ID immediately after acquisition and again just before release. Each entry should be followed by that same task’s exit before the next entry appears. Keep this check when switching executors.

> Thread sasta ho gaya, database connection nahi. Limit us resource par lagao jiska stock kam hai.

## Switch the executor on Java 21

With JDK 21 or later replace the executor declaration with \`ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor();\`. Leave the permit bound unchanged. Run the file again. Both outputs should stay the same. To verify the switch, inspect \`Thread.currentThread().isVirtual()\` inside fetch on Java 21.

A virtual thread is normally created per task. Pooling virtual threads simply to limit database traffic confuses thread lifetime with connection capacity. A semaphore or connection pool can express the capacity directly.

## Debug apparent saturation

If latency still rises, inspect connection waits, request deadlines, memory used by outstanding work and remote limits. On Java 21 a long blocking operation inside synchronized code can pin a carrier. For a local investigation on that version, use \`-Djdk.tracePinnedThreads=full\`. Java 24 changed monitor-related pinning behavior, so check the deployed JDK before applying older advice.

Structured concurrency groups related child tasks so their lifetimes and failures can be managed by a parent scope. Its Java 21 API is a preview feature requiring explicit opt-in. The virtual-thread executor used above is a standard Java 21 API.`,
};
