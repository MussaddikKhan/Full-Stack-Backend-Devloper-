export default {
  topic: "java",
  id: "async",
  name: "Executors & futures",
  title: "Building a responsive price service",
  related: ["futures", "virtual", "parallel", "price-service"],
  drills: [
    {
      id: "async-1",
      section: "Executors & futures",
      title:
        "What is the difference between get and join on CompletableFuture?",
      answer:
        "get declares checked interruption and execution failures. join exposes exceptional completion through an unchecked CompletionException in the usual failure case.",
      followUp: "Which supports an explicit wait timeout?",
      reply:
        "get has a timed overload. For Java 9 and later orTimeout can exceptionally complete a future.",
    },
    {
      id: "async-2",
      section: "Executors & futures",
      title: "Where does supplyAsync run without an explicit executor?",
      answer:
        "It normally uses the common ForkJoinPool, with a fallback when the pool cannot support parallelism of at least two.",
      followUp: "Why choose an explicit executor for I/O?",
      reply:
        "Slow remote calls can block shared workers needed elsewhere. A dedicated bounded pool isolates the impact.",
    },
    {
      id: "async-3",
      section: "Executors & futures",
      scenario: true,
      title: "What happens if one thenCombine input fails?",
      answer:
        "The normal combining function cannot run without both successful results. The composed future completes exceptionally.",
      followUp: "Can I replace failed stock with zero?",
      reply:
        "Only if the business defines them as equivalent. Usually mark stock unknown and keep purchase validation separate.",
    },
    {
      id: "async-4",
      section: "Executors & futures",
      title: "How do shutdown and shutdownNow differ?",
      answer:
        "shutdown refuses new submissions while allowing accepted tasks to finish. shutdownNow attempts to interrupt running tasks and returns tasks that never started.",
      followUp: "Does it guarantee immediate stop?",
      reply:
        "No. A task may ignore interruption or block in a non-interruptible call. Set deadlines and await termination.",
    },
    {
      id: "async-5",
      section: "Executors & futures",
      title: "When is thenCompose more useful than thenApply?",
      answer:
        "When the transformation itself returns a future. For example fetch a member first, then fetch loans using that member ID.",
      followUp: "What if both calls are independent?",
      reply:
        "Start them independently and combine the results. Chaining creates an unnecessary dependency.",
    },
  ],
  body: `A product page calls two services. The price service takes 300 ms and inventory takes 200 ms. The user wants both. Do we have to make them wait 500 ms?

## Draw the dependencies first

If the price request needs the inventory result, it must wait. If both only need the product ID, we can start them together. With capacity available, the combined wait can approach the slower 300 ms plus overhead. The actual services have done the same amount of work.

A thread pool accepts tasks, schedules them on workers and may queue work when every worker is busy. A Future is a handle to a result that may arrive later. Calling get immediately after every submission can turn independent operations back into a sequence.

## Compose instead of blocking early

~~~java
ExecutorService pool = Executors.newFixedThreadPool(2);
try {
    var price = CompletableFuture.supplyAsync(() -> 120, pool);
    var stock = CompletableFuture.supplyAsync(() -> 3, pool);
    var page = price.thenCombine(stock,
        (p, s) -> "Price " + p + ", stock " + s);
    System.out.println(page.get(1, TimeUnit.SECONDS));
} finally {
    pool.shutdown();
}
~~~

This demonstration uses \`java.util.concurrent.*\` and a main method that declares \`throws Exception\`. Replace the two constants with remote calls mentally. \`thenCombine\` needs both values. \`thenApply\` transforms one completed value. \`thenCompose\` starts another asynchronous operation that depends on the first result and avoids nested futures.

A timeout on get limits how long this caller waits. It does not automatically stop the underlying HTTP call. Give each client a transport deadline and plan what happens to unfinished work.

## Size for failure

A fixed thread pool created with the factory above has an unbounded queue. It is fine for two demonstration tasks. In a production path with a busy dependency, submissions may arrive faster than workers finish. At 100 requests per second with an average wait of half a second, around 50 requests can be in flight in steady state. If the dependency slows to five seconds the same arrival rate demands roughly 500.

Use a bounded queue, limit concurrency per dependency and choose what to reject. A product page might show stock as unknown. A checkout must verify it before promising delivery. Missing data is different from zero.

## Where Java 21 fits

Virtual threads make many blocking waits cheaper in Java 21. They can let a developer write a straightforward blocking method per task without dedicating one platform thread throughout each supported wait. They do not create database connections or increase CPU capacity. Keep limits on the scarce resource itself.

> Future ka matlab kaam ka result baad mein milega. Agar submit karte hi get laga diya, toh agla kaam start hone ka mauka hi nahi diya.

**Try it.** Write down the page result if inventory times out but price succeeds. Decide whether the page can be viewed, whether the purchase button should work and which metric would reveal the failure.

## Combine two independent results

Make both tasks return fixed amounts first. That removes the network from the test and lets you verify which executor runs the work and where the results meet.

~~~java
import java.util.concurrent.*;

public class QuoteSum {
    public static void main(String[] args) throws Exception {
        ExecutorService workers = Executors.newFixedThreadPool(2);
        try {
            var base = CompletableFuture.supplyAsync(() -> 500, workers);
            var fee = CompletableFuture.supplyAsync(() -> 20, workers);
            var total = base.thenCombine(fee, Integer::sum);
            System.out.println(total.get(3, TimeUnit.SECONDS));
        } finally {
            workers.shutdown();
        }
    }
}
~~~

~~~output
520
~~~

Replace the fee expression with \`Integer.parseInt("unknown")\`. Look under ExecutionException for NumberFormatException. A missing fee should produce an explicit failure unless there is a defined business fallback.`,
};
