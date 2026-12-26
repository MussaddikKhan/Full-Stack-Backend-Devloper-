export default {
  topic: "java",
  id: "locals",
  name: "ThreadLocal & cleanup",
  title: "Why a request sees the previous user",
  related: [],
  drills: [
    {
      id: "locals-1",
      section: "ThreadLocal & cleanup",
      title: "Why did calling remove in main fail to clean the pool?",
      answer:
        "remove affects only the current thread’s value. The stale entry belongs to the worker.",
      followUp: "Where should cleanup run?",
      reply:
        "Inside the worker task, after installing the context and regardless of outcome.",
      scenario: true,
    },
    {
      id: "locals-2",
      section: "ThreadLocal & cleanup",
      title: "Can a ThreadLocal cause memory retention?",
      answer:
        "A long-lived worker can retain a large value. Even weak keys do not guarantee immediate cleanup of stale values.",
      followUp: "What would you inspect in a heap dump?",
      reply:
        "Paths from live threads through their thread-local storage to retained request objects.",
    },
    {
      id: "locals-3",
      section: "ThreadLocal & cleanup",
      title: "Does InheritableThreadLocal solve executor propagation?",
      answer:
        "It can copy an initial value when a child thread is created. Pool threads may have been created long before the request.",
      followUp: "What is a predictable alternative?",
      reply:
        "Capture the required values when submitting, install them around execution and restore prior state.",
    },
    {
      id: "locals-4",
      section: "ThreadLocal & cleanup",
      title: "Is a ThreadLocal object automatically safe to share?",
      answer:
        "The variable separates references per thread. Different threads can still store the same mutable object.",
      followUp: "What should each worker own?",
      reply:
        "An independent value or an immutable shared value with explicit ownership.",
    },
  ],
  check: [
    "Who must remove a context installed by a pooled task?",
    2,
    [
      "Any thread with the ThreadLocal reference",
      "Each thread has a separate value.",
    ],
    ["Only the JVM at exit", "That allows stale data during normal service."],
    [
      "The worker executing the task",
      "Cleanup must affect the same thread’s storage.",
    ],
  ],
  body: `One support ticket shows user A’s request ID in user B’s logs. The requests never overlapped. A thread pool reused a worker, and the logging code confused the lifetime of a request with the lifetime of a thread.

## The next customer inherits the last name

Imagine a worker writes the current customer’s ID on a sticky note beside their desk. That seems private enough. But when the same worker takes the next request, the note is still there. A thread pool reuses workers in just this way.

~~~unpack
ThreadLocal<String> request = new ThreadLocal<>();
ThreadLocal<String>|Class and value type|This object provides a separate String value for each thread that uses it.
request|Shared name|Different threads call the same variable’s methods. Each sees the value attached to its own thread.
new ThreadLocal<>()|Constructor call|Start without a custom initial value. A thread that has not set anything will read null.
~~~

~~~sequence
Job A|Store A|The only pool worker calls request.set("A"). The job ends without removing the ID.
Next job|Still A|The same worker calls request.get() before setting a new ID. It sees the previous customer.
After cleanup|null|A finally block calls request.remove() on the worker. The next read on that thread starts clean.
~~~

## Match state to the correct lifetime

Each ThreadLocal provides a separate value per accessing thread. A pool can run thousands of requests on one thread. A value left behind at the end of one task can still be present in the next task. Reusing a worker does not automatically reset application context.

## Prove reuse with one worker

~~~java
import java.util.concurrent.*;

public class RequestScope {
    static final ThreadLocal<String> request = new ThreadLocal<>();

    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor();
        try {
            pool.submit(() -> request.set("A")).get();
            String leaked = pool.submit(() -> request.get()).get();
            System.out.println(leaked);
            pool.submit(() -> {
                request.set("B");
                try { System.out.println(request.get()); }
                finally { request.remove(); }
            }).get();
            String after = pool.submit(() -> request.get()).get();
            System.out.println(after);
        } finally {
            pool.shutdown();
        }
    }
}
~~~

~~~output
A
B
null
~~~

All four submitted jobs run on the one worker in the pool. Read the first two as a bug report. Job one sets A and leaves. Job two has never received an ID, yet \`request.get()\` returns A. The new request inherited the previous user’s log label.

Job three installs B and prints it. Even if the body throws, its \`finally\` block runs \`request.remove()\`. Job four reads null. The final line is evidence that cleanup happened on the worker.

Try moving \`request.remove()\` to the main thread after submission. The worker’s value survives because you cleared a different thread’s storage. Always put cleanup around the actual work on the same thread.

> Request khatam hui hai, worker thread zinda hai. Usi thread par cleanup nahi kiya to agle request ko purana data mil sakta hai.

## Debug a leak across task boundaries

Log a harmless request ID and thread name at entry and exit. Force a handler to throw and verify that the following task has no stale value. Place cleanup in finally at the boundary that installed the context. For nested scopes restore a previous legitimate context instead of always discarding it.

An async stage may run on a different thread. Pass essential authorization information explicitly as a validated immutable value. Do not rely on ThreadLocal to make a security decision across arbitrary executors.`,
};
