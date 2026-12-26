export default {
  topic: "java",
  id: "pools",
  name: "Thread pools & saturation",
  title: "When an executor runs out of room",
  related: [],
  drills: [
    {
      id: "worker-bound",
      section: "Thread pools & saturation",
      title: "Why might an object pool make an operation slower?",
      answer:
        "Coordination, retention and cleanup can cost more than allocating a small short-lived object. Pooling is useful for scarce resources such as database connections.",
      followUp: "How do I decide?",
      reply:
        "Compare the same request load with and without the pool. Count completed requests per second, measure how long the slowest one percent waited, and see how much memory remains in use after cleanup.",
      scenario: true,
    },
    {
      id: "pools-1",
      section: "Thread pools & saturation",
      title: "How do pool.execute(task) and pool.submit(task) expose failures?",
      answer:
        "If a task submitted with pool.execute(task) throws, the worker’s uncaught exception handler can report it. With pool.submit(task), the Future stores the failure. Calling future.get() reports it in ExecutionException. Ignoring that Future can hide the problem.",
      followUp: "Why can an error seem to disappear?",
      reply:
        "If callers ignore the Future, they may never inspect the captured failure.",
    },
    {
      id: "pools-2",
      section: "Thread pools & saturation",
      title: "When is CallerRunsPolicy dangerous?",
      answer:
        "It makes a submitting thread do work under saturation. A request thread may miss its deadline or an event-loop thread may stall unrelated requests.",
      followUp: "What could the API return instead?",
      reply:
        "Reject explicitly and signal overload with a suitable retry policy.",
      scenario: true,
    },
    {
      id: "pools-3",
      section: "Thread pools & saturation",
      title: "What do pool.shutdown() and pool.shutdownNow() guarantee?",
      answer:
        "pool.shutdown() stops new submissions and lets accepted work finish. Calling pool.shutdownNow() tries to interrupt workers and returns the tasks still queued. A task can ignore interruption, so you still need to check that the pool ended.",
      followUp: "How do I confirm termination?",
      reply:
        "Use awaitTermination() with a bounded timeout and deal with workers that ignore interruption.",
    },
    {
      id: "pools-4",
      section: "Thread pools & saturation",
      title: "How are Runnable and Callable different?",
      answer:
        "Runnable.run() returns void and cannot declare arbitrary checked exceptions. Callable.call() returns a value and may throw Exception.",
      followUp: "What does submitting a Runnable return?",
      reply:
        "A Future that can signal completion and failure, usually yielding null on success.",
    },
    {
      id: "pools-5",
      section: "Thread pools & saturation",
      title: "When should scheduled execution use fixed delay?",
      answer:
        "Use fixed delay to wait a period after each completion. Fixed rate aims for a periodic schedule based on start times.",
      followUp: "What if a periodic task throws?",
      reply:
        "Subsequent executions of that periodic task can be suppressed. Monitor and handle expected errors.",
    },
  ],
  check: [
    "One worker is busy and a one-slot queue is full. What does AbortPolicy do on the next submission?",
    1,
    ["Silently discard", "That would hide overload."],
    [
      "Throw RejectedExecutionException",
      "No queue space or worker is available.",
    ],
    ["Interrupt the first task", "Rejection does not cancel existing work."],
  ],
  body: `A web service receives ten tasks per second. Two workers each finish two tasks per second. The queue grows by about six tasks per second. Latency grows long before CPU usage looks alarming.

## Follow the first rejected job

A thread pool is a group of workers with somewhere to put jobs until a worker becomes free. Shrink it to one worker and one waiting space. Keep the worker busy so every arrival has a predictable outcome.

~~~unpack
new ArrayBlockingQueue<>(1)
new|Keyword|Create the waiting area to pass into the pool constructor.
ArrayBlockingQueue|Class|A thread-safe queue with a fixed capacity. In the pool it stores tasks waiting for workers.
1|Capacity|One task can wait in addition to the task the worker is already running.
~~~

~~~sequence
Task A|Running|Start the only worker and deliberately keep it busy. The queue is still empty.
Task B|Queued|The worker is occupied. B can wait in the one free place.
Task C|Rejected|The queue and the allowed worker count are both full. With AbortPolicy the submitter gets RejectedExecutionException.
~~~

This example has a fixed limit of one worker. A larger maximum can let a pool create another worker when its queue fills. Look at both limits before explaining a rejection.

## Follow a submission through the pool

Executor defines task execution. ExecutorService adds submission, futures and lifecycle management. ThreadPoolExecutor lets you define the core worker count, maximum, queue and rejection policy.

For ordinary submissions it first starts workers up to core size, then offers work to the queue, then may grow toward the maximum when queuing fails. If neither path accepts the task, the rejection policy runs. An unbounded queue can make a large maximum irrelevant.

## Force rejection without timing luck

~~~java
import java.util.concurrent.*;

public class PoolLimit {
    public static void main(String[] args) throws Exception {
        var pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(1), new ThreadPoolExecutor.AbortPolicy());
        var gate = new CountDownLatch(1);
        try {
            Future<Integer> one = pool.submit(() -> { gate.await(); return 1; });
            Future<Integer> two = pool.submit(() -> 2);
            try {
                pool.submit(() -> 3);
            } catch (RejectedExecutionException full) {
                System.out.println("busy");
            }
            gate.countDown();
            System.out.println(one.get() + two.get());
        } finally {
            gate.countDown();
            pool.shutdown();
        }
    }
}
~~~

~~~output
busy
3
~~~

The word “busy” belongs to the **third** submission. The first worker is waiting at \`gate.await()\`. Job two is in the only queue slot. The pool cannot accept job three and \`AbortPolicy\` tells the submitting thread immediately by throwing RejectedExecutionException.

The catch prints “busy” and execution reaches \`gate.countDown()\`. Now job one returns 1. The worker takes job two and returns 2. The main thread waits for both results and prints their sum, 3. The rejected task that would also have returned 3 never ran.

Change the third task’s return value to 99. The output stays “busy” and 3. This is a useful debugging trick when a coincidental number makes two explanations look equally convincing.

> Sab workers khud wait kar rahe hain aur jiska wait hai woh task queue mein hai. Ab queue se usko uthayega kaun?

## Debug a service that appears frozen

A pool of one can deadlock itself when a worker submits another task to the same pool and immediately calls child.get() on the returned Future. The child queues behind the waiting parent. Look for all workers waiting on futures while the queue length stays positive. Remove the nested blocking wait or separate the dependency.

Track queue age, active workers, completed count, rejection count and downstream response time. A cached thread pool can grow threads aggressively. A fixed pool can accumulate a huge queue. Pick bounds with the scarce downstream resource in mind.`,
};
