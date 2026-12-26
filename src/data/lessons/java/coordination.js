export default {
  topic: "java",
  id: "coordination",
  name: "Latches, barriers & permits",
  title: "How can a test tell when a worker is ready?",
  related: [],
  drills: [
    {
      id: "coordination-1",
      section: "Latches, barriers & permits",
      title: "Does notify() release the monitor immediately?",
      answer:
        "No. A notified thread can continue only after it regains the monitor. The notifying thread still holds it until exiting the synchronized region.",
      followUp: "Why might notifyAll() be safer?",
      reply:
        "Multiple waiting conditions may share one monitor. All waiters can recheck their own condition.",
    },
    {
      id: "coordination-2",
      section: "Latches, barriers & permits",
      title: "Why can a fair semaphore still have poor throughput?",
      answer:
        "Fairness may increase scheduling and handoff costs. Untimed tryAcquire() can also bypass fairness.",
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
    ["Thread.sleep()", "Elapsed time does not establish readiness."],
  ],
  body: `An integration test sleeps one second before checking a worker. It passes locally but fails on a busy build machine. Replace the guess with a signal that describes what the test actually needs.

## Replace a guess with a signal

You want to inspect a worker after it has prepared a file. Waiting a second makes a fast test slower and still fails on a slow laptop. Make the worker announce the event that matters.

~~~unpack
var ready = new CountDownLatch(1);
ready|Shared variable|Both the worker and the test receive this same object.
CountDownLatch|Class|A gate that opens when a countdown reaches zero. Once open, this gate stays open.
1|Initial count|One worker must report readiness. Use a count of three if three independent workers must each report once.
~~~

~~~sequence
Test|await()|The test calls ready.await(). While the count is one it cannot continue past this point.
Worker|countDown()|The worker finishes setup and calls ready.countDown(). The count reaches zero.
Test|Continue|The test can now inspect the prepared data. If the worker arrived early, await() would return immediately.
~~~

In a test, give the wait a time limit and report which signal was missing. Otherwise a worker that failed before signalling could leave the entire test run hanging.

## Distinguish three kinds of waiting

CountDownLatch starts with a count. Each countDown() moves it closer to zero. Await passes once zero is reached, even for later callers. CyclicBarrier gathers a fixed number of participants at a rendezvous and can be reused for another round. Semaphore controls how many permits may be held at once.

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

There are two conversations in this program. First the worker tells main “I reached the starting line” by calling \`ready.countDown()\`. That releases \`ready.await()\` and lets main print “ready”. The worker still has to wait at a second gate.

Only after printing does main call \`start.countDown()\`. The worker can now finish \`start.await()\`, take a permit and print “working”. The \`finally\` block gives the permit back even if the work throws.

Finally \`worker.join()\` tells main the worker has ended. It now reads one available permit. Delete the release locally and the worker can still finish, but the final count is zero. The next task might wait forever. That single number tests cleanup.

> Ready ka matlab worker pahunch gaya. Start ka matlab ab usko kaam shuru karne ki permission mili. Dono alag signals hain.

## Debug a hanging run

If the worker fails before \`ready.countDown()\`, main could wait forever. Use \`ready.await(1, TimeUnit.SECONDS)\` in a test. A false result means the signal did not arrive in time. Capture the worker’s stack before ending the test. For a latch that means “finished”, put \`countDown()\` in \`finally\` and record any error separately. Finishing and succeeding are different outcomes.

For lower-level coordination, call \`wait()\` only while holding the same monitor. Recheck the condition in a while loop after waking. A signal can arrive when another consumer wins the work, or a wake-up can be spurious.`,
};
