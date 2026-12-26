export default {
  topic: "java",
  id: "starvation",
  name: "Thread pool starvation",
  title: "Why did the only worker wait for itself?",
  related: [],
  drills: [
    {
      id: "starvation-1",
      section: "Thread pool starvation",
      title: "Why did a timeout leave one job queued?",
      answer:
        "Future.get() only limits the caller's wait. In this program we read the queue before explicitly cancelling the child.",
      followUp: "Does cancel(false) remove its queue entry immediately?",
      reply:
        "It prevents execution if cancellation wins before the job starts. The cancelled task can still occupy queue space until removed or dequeued.",
    },
    {
      id: "starvation-2",
      section: "Thread pool starvation",
      title: "Why did replacing get() with join() fail to help?",
      answer:
        "Both methods can wait for a missing result. Changing how exceptions are reported did not free the only worker.",
      followUp: "What actually breaks the cycle?",
      reply:
        "Return a dependent stage, call the cheap child directly, or arrange independent capacity where it makes sense.",
      scenario: true,
    },
    {
      id: "starvation-3",
      section: "Thread pool starvation",
      title:
        "What is the difference between thenApply() and thenCompose() here?",
      answer:
        "The tax addition returns an integer, so thenApply() maps the result. The function scheduling tax returns a future, so thenCompose() connects that future to the rest of the chain.",
      followUp: "What happens with thenApply() for both?",
      reply:
        "The outer result would contain another future. Completing the outer stage alone would not mean the bill was ready.",
    },
    {
      id: "starvation-4",
      section: "Thread pool starvation",
      title: "Should I make the queue unbounded during a traffic spike?",
      answer:
        "It can hide overload by accepting more work while wait times and memory usage grow. Bound the queue and decide what callers see when it fills.",
      followUp: "What does the default rejection handler throw?",
      reply:
        "An AbortPolicy rejects submission with RejectedExecutionException. Convert expected overload into an explicit service response.",
      scenario: true,
    },
    {
      id: "starvation-5",
      section: "Thread pool starvation",
      title: "Why can a thread dump say no deadlocks detected?",
      answer:
        "A worker waiting on a future can depend on an unscheduled task. That is different from two threads each holding a lock the other needs.",
      followUp: "What evidence completes the picture?",
      reply:
        "Match the waiting parent to a queued child and show that no worker is available to execute it.",
    },
  ],
  check: [
    "What allows the second calculation to finish with just one worker?",
    0,
    [
      "The stage returns without waiting for its queued child",
      "The worker can pick up the next task.",
    ],
    [
      "The executor automatically creates another worker",
      "The maximum pool size is one.",
    ],
    ["The timeout calculates the tax", "It only ends the first wait."],
  ],
  body: `A checkout task submits a tax calculation and calls \`get()\` to wait for the result. Neither method contains a loop. The CPU is nearly idle. Requests still time out. Before adding threads, draw who needs whom.

## Put a name beside each job

The executor has one worker. A queue holds accepted jobs that have not started. A job sitting in that queue cannot do any calculation until a worker becomes free.

~~~sequence
Checkout|1 busy|The worker starts checkout. The queue is empty.
Tax submitted|1 queued|Checkout asks the same pool to run tax. The worker is still running checkout.
Checkout waits|0 free|Checkout needs tax to finish. Tax needs checkout to release the worker. No monitor cycle is required.
~~~

> Ek hi worker hai. Checkout bol raha hai pehle tax nikalo. Tax queue mein hai aur bol raha hai pehle worker khali karo. Ab samjho ki CPU idle hote hue bhi request kyun atki hai.

The tax task can be perfectly correct. The mistake is how we scheduled it. This is called **thread starvation deadlock**. A lock deadlock detector can miss it because the cycle goes through the work queue.

## Reproduce the failure with an escape route

~~~unpack
int tax = child.get(100, TimeUnit.MILLISECONDS);
child|Future variable|A handle to the tax job, which may still be waiting in the queue.
get|Future method|Block the caller until the result is available or the wait fails.
100, TimeUnit.MILLISECONDS|Wait limit|After about a tenth of a second the caller can get a TimeoutException. The queued task still exists.
~~~

The timeout in this program lets us observe the problem without leaving your terminal stuck. The second version gives the worker back to the executor before the next calculation needs it.

~~~java
import java.util.concurrent.*;

public class QueueFreeze {
    public static void main(String[] args) throws Exception {
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
            1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(4));
        try {
            Future<String> checkout = pool.submit(() -> {
                Future<Integer> child = pool.submit(() -> 18);
                try {
                    return "Tax " + child.get(100, TimeUnit.MILLISECONDS);
                } catch (TimeoutException stuck) {
                    int queued = pool.getQueue().size();
                    child.cancel(false);
                    return "Timed out with " + queued + " queued";
                }
            });
            System.out.println(checkout.get());
            CompletableFuture<Integer> bill =
                CompletableFuture.supplyAsync(() -> 100, pool)
                    .thenCompose(base ->
                        CompletableFuture.supplyAsync(() -> 18, pool)
                            .thenApply(tax -> base + tax));
            System.out.println("Bill " + bill.get());
        } finally {
            pool.shutdownNow();
        }
    }
}
~~~

~~~output
Timed out with 1 queued
Bill 118
~~~

The first \`get()\` runs **inside** the only worker. The last \`bill.get()\` runs in main, which has no pool slot to give up. \`thenCompose()\` accepts a function returning another stage and passes its eventual result along. That function can return as soon as it schedules the tax job.

## Read a real incident in three passes

1. Take two thread dumps several seconds apart with \`jcmd PID Thread.print\`. Replace PID with the Java process number from \`jcmd -l\`. Look for the same checkout method below \`FutureTask.get()\` in both.
2. Compare active workers, the queue length and completed task count over time. A full pool with growing queued work and no completions supports the theory. One waiting worker in an otherwise idle pool may be normal.
3. Trace where the child is submitted. If it needs the same full pool, remove that wait. For a cheap local tax calculation, a plain method call is even simpler. Reserve asynchronous composition for actual independent or delayed operations.

## Check the fix under load

With two workers, one checkout might pass, yet two simultaneous parents can occupy both slots again. Test with enough parents to fill the pool. Track the oldest queued request and count tasks rejected when the bounded queue fills. A clean failure with a useful response is better than accepting work long after its deadline.`,
};
