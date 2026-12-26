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
        "A BLOCKED thread is trying to enter a synchronized region whose monitor someone else owns. A WAITING thread may be waiting for another thread to end in worker.join(), or for a signal in Object.wait(). Follow the method at the top of its stack to see what it needs.",
      followUp: "Can a ReentrantLock waiter show WAITING?",
      reply:
        "Yes. A lock can pause the thread until it gets a signal to try again. Java calls that parking. Look for LockSupport.park() in the thread dump.",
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
      "writer.join() automatically releases every lock",
      "It does not release the unrelated monitor held by the caller.",
    ],
    [
      "The writer needs that monitor to finish",
      "Waiting while holding it creates a circular dependency.",
    ],
    ["The thread name would change", "Names do not control locking."],
  ],
  body: `A service stops replying. CPU is low, there is no stack trace in the logs, and restarting makes the symptom disappear. Next time capture the thread stacks while the service is stuck.

## Identify the person holding the key

A thread dump is a snapshot of threads and the methods they are inside. Imagine a queue outside the receipt printer. Ten people in the queue tell you where the delay is visible. The person holding the printer tells you where to investigate first.

~~~unpack
Thread.State state = writer.getState();
Thread.State|Enum type|A fixed set of labels Java uses to describe the current state of a thread.
writer|Thread variable|This is the receipt-writer thread we want to inspect. The inspecting thread is a different one.
.getState()|Method call|Read one snapshot. The answer could change immediately afterwards. It is evidence for diagnosis, not permission to proceed.
~~~

Here \`main\` owns a particular object’s lock. The writer needs that same lock to enter its \`synchronized\` block. Java calls this state \`BLOCKED\`. If main waits for the writer to finish before leaving the block, neither can move. Release the lock first, then call \`writer.join()\`.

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

The first line comes from \`main\`. It owns the monitor, the lock attached to our shared object. The writer has reached the line that needs the same monitor and is now BLOCKED. The example checks this state with a time limit so a failed demonstration cannot spin forever.

The closing brace of the synchronized block releases the monitor. Only then can the writer enter and print “entered”. After \`writer.join()\` returns, the worker has finished, so the final state is TERMINATED.

If “entered” never appeared, the next question would be “which thread still holds the object?” You can answer that from a dump without guessing from CPU usage. In real code, coordinate threads with a signal. The polling loop here exists only to let you observe the state.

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

Match the same monitor identifier across frames. The writer needs M and main owns M. There is no reverse dependency here. Resume main and the writer finishes. Moving \`writer.join()\` inside the synchronized block would make main wait for a thread that needs its lock. Leave \`writer.join()\` outside.

## Decide what to fix

Compare several dumps and latency metrics. An owner waiting for slow I/O inside a critical section can delay many unrelated requests. Capture immutable inputs under the lock, perform expensive work outside and revalidate before committing changes. For explicit locks inspect parked stacks and ownable synchronizers too.

> Pehle dekho kaun ruk gaya. Phir dekho usko kya chahiye aur woh cheez kisne pakdi hai. Owner bhi kisi aur ka wait kar raha hai to us chain ko follow karo.`,
};
