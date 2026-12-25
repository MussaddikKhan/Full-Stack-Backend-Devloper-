export default {
  topic: "java",
  id: "coordination",
  name: "Latches, barriers & permits",
  title: "Waiting for a signal without guessing a sleep",
  related: [],
  drills: [
    {
      id: "coordination-1",
      section: "Latches, barriers & permits",
      title: "Does notify release the monitor immediately?",
      answer:
        "No. A notified thread can continue only after it regains the monitor. The notifying thread still holds it until exiting the synchronized region.",
      followUp: "Why might notifyAll be safer?",
      reply:
        "Multiple waiting conditions may share one monitor. All waiters can recheck their own condition.",
    },
    {
      id: "coordination-2",
      section: "Latches, barriers & permits",
      title: "Why can a fair semaphore still have poor throughput?",
      answer:
        "Fairness may increase scheduling and handoff costs. Untimed tryAcquire can also bypass fairness.",
      followUp: "When would fairness be useful?",
      reply:
        "When persistent starvation matters more than maximizing throughput.",
      scenario: true,
    },
    {
      id: "coordination-3",
      section: "Latches, barriers & permits",
      title: "How is a semaphore different from a lock?",
      answer:
        "A semaphore manages permits and does not require the releasing thread to be the acquirer. A ReentrantLock has an owner.",
      followUp: "What error can inflate a permit pool?",
      reply: "Releasing even when acquire was interrupted before success.",
    },
    {
      id: "coordination-4",
      section: "Latches, barriers & permits",
      title: "How do I distinguish deadlock, starvation and livelock?",
      answer:
        "Deadlock has a cycle of dependencies. Starvation means one participant rarely progresses. Livelock means active reactions keep preventing completion.",
      followUp: "What evidence helps?",
      reply:
        "Compare multiple thread dumps with completed-work counters and CPU activity.",
    },
  ],
  check: [
    "Three workers should start the next phase together, repeatedly. Which tool matches?",
    0,
    ["CyclicBarrier", "The same parties can rendezvous for successive rounds."],
    ["A one-shot latch alone", "After reaching zero it stays open."],
    ["Thread.sleep", "Elapsed time does not establish readiness."],
  ],
  body: `An integration test sleeps one second before checking a worker. It passes locally but fails on a busy build machine. Replace the guess with a signal that describes what the test actually needs.

## Distinguish three kinds of waiting

CountDownLatch starts with a count. Each countDown moves it closer to zero. Await passes once zero is reached, even for later callers. CyclicBarrier gathers a fixed number of participants at a rendezvous and can be reused for another round. Semaphore controls how many permits may be held at once.

For a worker test you might need two distinct signals, “worker has arrived” and “worker may proceed”. A single signal for both directions lets the wrong party continue first.

## Release a waiting worker

~~~java
import java.util.concurrent.*;

public class WorkGate {
    public static void main(String[] args) throws Exception {
        var ready = new CountDownLatch(1);
        var start = new CountDownLatch(1);
        var slots = new Semaphore(1);
        Thread worker = new Thread(() -> {
            ready.countDown();
            try {
                start.await();
                slots.acquire();
                try { System.out.println("working"); }
                finally { slots.release(); }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        worker.start();
        ready.await();
        System.out.println("ready");
        start.countDown();
        worker.join();
        System.out.println(slots.availablePermits());
    }
}
~~~

~~~output
ready
working
1
~~~

The first latch lets main know that the worker reached a defined point. The second prevents printing working before main prints ready. The semaphore’s permit is released in finally only after acquire succeeds. A failed acquire must never create a new permit.

> Ready ka matlab worker pahunch gaya. Start ka matlab ab usko kaam shuru karne ki permission mili. Dono alag signals hain.

## Debug a hanging run

If a worker exits early before countDown, another thread can wait indefinitely. Use a bounded await in a test and include thread stacks on timeout. Count down in finally when the signal means finished, and record failures separately. A finished worker is not necessarily a successful worker.

For lower-level coordination, call \`wait\` only while holding the same monitor. Recheck the condition in a while loop after waking. A signal can arrive when another consumer wins the work, or a wake-up can be spurious.`,
};
