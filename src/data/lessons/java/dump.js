export default {
  topic: "java",
  id: "dump",
  name: "Thread dumps & deadlocks",
  title: "Diagnosing a request stuck behind a lock",
  related: [],
  drills: [
    {
      id: "dump-1",
      section: "Thread dumps & deadlocks",
      title: "What is the difference between BLOCKED and WAITING?",
      answer:
        "BLOCKED specifically covers waiting for an intrinsic monitor. WAITING can include an indefinite join, Object.wait or parking.",
      followUp: "Can a ReentrantLock waiter show WAITING?",
      reply: "Yes. Explicit locks commonly use parking internally.",
    },
    {
      id: "dump-2",
      section: "Thread dumps & deadlocks",
      title: "Why did our deadlock detector report nothing despite a hang?",
      answer:
        "A pool starvation problem, missing latch signal or external dependency may have no monitor ownership cycle.",
      followUp: "What else should I collect?",
      reply:
        "Queue length, active workers, outstanding requests, dependency timings and several thread dumps.",
      scenario: true,
    },
    {
      id: "dump-3",
      section: "Thread dumps & deadlocks",
      title: "How do lock splitting and striping differ?",
      answer:
        "Splitting separates unrelated protected state. Striping maps many independent keys to a smaller set of locks.",
      followUp: "What if one operation crosses stripes?",
      reply:
        "Acquire all required stripes in a consistent order and handle duplicate stripe IDs.",
    },
    {
      id: "dump-4",
      section: "Thread dumps & deadlocks",
      title: "When does a read-write lock help?",
      answer:
        "It permits concurrent readers while writers require exclusive access. It helps when reads dominate and protected work justifies coordination overhead.",
      followUp: "Why can upgrading a read lock be dangerous?",
      reply:
        "Waiting for exclusive ownership while still holding a read lock can prevent the writer from progressing.",
    },
  ],
  check: [
    "Why must writer.join() be outside the synchronized block?",
    1,
    [
      "join automatically releases every lock",
      "It does not release the unrelated monitor held by the caller.",
    ],
    [
      "The writer needs that monitor to finish",
      "Waiting while holding it creates a circular dependency.",
    ],
    ["The thread name would change", "Names do not control locking."],
  ],
  body: `A service stops replying. CPU is low, there is no stack trace in the logs, and restarting makes the symptom disappear. Next time capture the thread stacks while the service is stuck.

## Separate a slow owner from a cycle

A monitor is associated with an object. A synchronized block acquires that monitor before entering. If another thread owns it, the contender may appear BLOCKED. A waiting thread by itself does not prove a deadlock. Find the owner and ask whether that owner can complete.

In a two-lock deadlock, worker A owns lock 1 and requests 2. Worker B owns 2 and requests 1. Mutual exclusion, holding while waiting, no forced release and a cycle make the stalemate possible. Use one consistent lock order to break the cycle.

## Observe a blocked worker safely

~~~java
import java.util.concurrent.*;

public class ObserveLock {
    public static void main(String[] args) throws Exception {
        Object monitor = new Object();
        var started = new CountDownLatch(1);
        Thread writer = new Thread(() -> {
            started.countDown();
            synchronized (monitor) {
                System.out.println("entered");
            }
        }, "receipt-writer");
        synchronized (monitor) {
            writer.start();
            started.await();
            long start = System.nanoTime();
            while (writer.getState() != Thread.State.BLOCKED) {
                if (System.nanoTime() - start > TimeUnit.SECONDS.toNanos(5))
                    throw new AssertionError("Worker did not reach monitor");
                Thread.yield();
            }
            // Put a breakpoint on the next line. Suspend only main.
            System.out.println(writer.getState());
        }
        writer.join();
        System.out.println(writer.getState());
    }
}
~~~

~~~output
BLOCKED
entered
TERMINATED
~~~

Main holds the monitor while the worker attempts to enter. The bounded polling loop is only an observation aid in this lab. Correct programs use coordination primitives instead of polling thread states. Leaving the block releases the monitor. Only then is it safe to join the worker.

## Read a dump line by line

With a full JDK, run \`jcmd -l\` in a second terminal while paused. Find this program’s process ID. Use \`jcmd PID Thread.print -l\` with the actual ID. This abbreviated illustration uses symbolic lock names.

~~~text
"receipt-writer" BLOCKED
    at ObserveLock.lambda$main$0(...)
    - waiting to lock <M>
"main" RUNNABLE
    at ObserveLock.main(...)
    - locked <M>
~~~

Match the same monitor identifier across frames. The writer needs M and main owns M. There is no reverse dependency here. Resume main and the writer finishes. Moving join inside the synchronized block would make main wait for a thread that needs its lock. Leave join outside.

## Decide what to fix

Compare several dumps and latency metrics. An owner waiting for slow I/O inside a critical section can delay many unrelated requests. Capture immutable inputs under the lock, perform expensive work outside and revalidate before committing changes. For explicit locks inspect parked stacks and ownable synchronizers too.

> Pehle dekho kaun ruk gaya. Phir dekho usko kya chahiye aur woh cheez kisne pakdi hai. Owner bhi kisi aur ka wait kar raha hai to us chain ko follow karo.`,
};
